import browser, { DeclarativeNetRequest, WebRequest } from 'webextension-polyfill'
import accountService from '../services/account'
import { showAccount, showSignedOut } from '../services/badge'
import cookie from '../services/cookie'
import { sessionBelongsToOtherAccount } from '../services/cookieSnapshot'
import ruleService from '../services/rule'
import { RequestMessage, Response } from '../types'
import {
  cookieHeader,
  findPageRule,
  findRequestRule,
  RESOURCE_TYPES,
  toDnrRules,
} from './requestRules'

async function syncAccounts() {
  const usernameCookie = await cookie.get('dotcom_user')
  const sessionCookie = await cookie.get('user_session')

  if (!usernameCookie || !sessionCookie) {
    return
  }

  const { value: account } = usernameCookie
  if (!account) {
    return
  }

  const existingAccounts = await accountService.getAll()
  if (sessionBelongsToOtherAccount(account, sessionCookie.value, existingAccounts)) {
    return
  }

  await accountService.upsert(account, await cookie.getAll())
  const accounts = await accountService.getAll()
  console.info('synced accounts', accounts)

  await updateDynamicRequestRules()

  try {
    const res = await fetch(`https://github.com/${account}.png?size=100`, { credentials: 'omit' })
    if (res.status === 200) {
      await accountService.saveAvatar(account, res.url)
    }
  } catch (error) {
    console.warn('Failed to fetch avatar', error)
  }

  await showAccount(account)
}

async function removeAccount(accountName: string) {
  await accountService.remove(accountName)
  if ((await ruleService.getDefaultAccount()) === accountName) {
    await ruleService.setDefaultAccount(undefined)
  }
  await updateDynamicRequestRules()
}

async function buildCookieValue(accountName: string): Promise<string | null> {
  const account = await accountService.find(accountName)
  return cookieHeader(account?.cookies ?? [], accountName)
}

async function buildAddRules(): Promise<DeclarativeNetRequest.Rule[]> {
  const accounts = await accountService.getAll()
  const cookiesByAccount = Object.fromEntries(accounts.map(({ name, cookies }) => [name, cookies]))
  return toDnrRules(
    await ruleService.getAll(),
    cookiesByAccount,
    await ruleService.getDefaultAccount(),
  )
}

// Runs one task at a time in call order. A failed task is logged and the queue moves on.
function serialize<A extends unknown[], R>(task: (...args: A) => Promise<R>) {
  let queue: Promise<unknown> = Promise.resolve()
  return (...args: A): Promise<R> => {
    const run = queue.then(() => task(...args))
    queue = run.catch((error) => console.error(error))
    return run
  }
}

// Serialized so overlapping refreshes don't remove and add the same rule ids at once
const updateDynamicRequestRules = serialize(async () => {
  if (!browser.declarativeNetRequest) {
    return
  }

  const existingRules = await browser.declarativeNetRequest.getDynamicRules()
  const removeRuleIds = existingRules.map((rule) => rule.id)
  const addRules = await buildAddRules()

  await browser.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules,
  })

  const rules = await browser.declarativeNetRequest.getDynamicRules()
  console.info('Current dynamic rules:', rules)
})

// Returns whether the account was switched. Serialized so switches never interleave their
// cookie writes, and the last requested page decides the account.
const switchForPage = serialize(async (url: string): Promise<boolean> => {
  const rules = await ruleService.getAll()
  const rule = findPageRule(rules, url, await ruleService.getDefaultAccount())
  if (!rule) {
    return false
  }

  // Swapping in the account that is already active would only churn its cookies
  const active = await cookie.get('dotcom_user')
  if (active?.value === rule.account) {
    return false
  }

  console.info('found an auto switch rule for url', url, rule)
  await accountService.switchTo(rule.account)
  return true
})

// Watch the requests, if the main_frame url matches any of the auto switch rules, switch to the account
function watchAutoSwitchRequests() {
  browser.webRequest.onBeforeRequest.addListener(
    (details) => {
      switchForPage(details.url).catch(() => {})
    },
    {
      urls: ['https://github.com/*'],
      types: ['main_frame'],
    },
  )
}

function watchCookies() {
  browser.cookies.onChanged.addListener(async (changeInfo) => {
    const { cookie, removed, cause } = changeInfo
    // Ignore other cookies
    if (cookie.name !== 'dotcom_user') {
      return
    }

    if (removed) {
      if (cause === 'overwrite') {
        return
      }
      console.info('dotcom_user cookie removed')
      await showSignedOut()
      return
    }

    console.info('New dotcom_user cookie', cookie.value)
    await syncAccounts()
  })
}

// Keep the request rules in step with rules and the default account edited in the popup
function watchRuleChanges() {
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && ('rules' in changes || 'defaultAccount' in changes)) {
      updateDynamicRequestRules().catch(() => {})
    }
  })
}

function handleMessage(message: RequestMessage) {
  const { type } = message
  switch (type) {
    case 'getAccounts':
      return accountService.getAllNames()
    case 'switchAccount':
      return accountService.switchTo(message.account)
    case 'removeAccount':
      return removeAccount(message.account)
    case 'clearCookies':
      return cookie.clear()
    case 'getAutoSwitchRules':
      return ruleService.getAll()
    case 'switchForPage':
      return switchForPage(message.url)
  }
}

function listenMessage() {
  browser.runtime.onMessage.addListener(async (request: unknown): Promise<Response<unknown>> => {
    try {
      const data = await handleMessage(request as RequestMessage)
      return { success: true, data }
    } catch (error: unknown) {
      return { success: false, error: error as Error }
    }
  })
}

function interceptRequests() {
  browser.webRequest.onBeforeSendHeaders.addListener(
    async (details) => {
      if (!details.requestHeaders) {
        return { requestHeaders: details.requestHeaders }
      }

      const rule = findRequestRule(
        await ruleService.getAll(),
        details.url,
        await ruleService.getDefaultAccount(),
      )
      if (rule) {
        const cookieValue = await buildCookieValue(rule.account)
        if (cookieValue) {
          for (const header of details.requestHeaders) {
            if (header.name.toLowerCase() === 'cookie') {
              header.value = cookieValue
            }
          }
        }
        console.info('interceptRequests: found an auto switch rule for url', details.url, rule)
      }

      return { requestHeaders: details.requestHeaders }
    },
    {
      urls: ['https://github.com/*'],
      types: RESOURCE_TYPES as WebRequest.ResourceType[],
    },
    ['blocking', 'requestHeaders'],
  )
}

function init() {
  watchAutoSwitchRequests()
  watchCookies()
  watchRuleChanges()
  listenMessage()

  if (!browser.declarativeNetRequest) {
    interceptRequests()
  }

  syncAccounts().catch((error) => {
    console.error('Failed to sync accounts on startup', error)
  })
}

init()
