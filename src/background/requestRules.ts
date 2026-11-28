import type { Cookies, DeclarativeNetRequest } from 'webextension-polyfill'
import { ACCOUNT_PARAM } from '../content/accountTag'
import type { Rule } from '../services/rule'

export const RESOURCE_TYPES: DeclarativeNetRequest.ResourceType[] = [
  'main_frame',
  'sub_frame',
  'csp_report',
  'websocket',
  'xmlhttprequest',
]

// A request belongs to a rule when its URL matches the rule's pattern, or when the page
// that sent it tagged it with the rule's account. The tag must name the account exactly.
export function requestPattern(rule: Rule): string {
  return `${rule.urlPattern}|[?&]${ACCOUNT_PARAM}=${rule.account}(&|$)`
}

export const DEFAULT_RULE_ID = 0

// Sign-in and sign-out pages are left out of the default account, so signing in to
// another account isn't undone by switching back to the default
export const AUTH_PAGE_PATTERN =
  '^https://github\\.com/(login|logout|session|sessions|signup|join|password_reset)([/?#]|$)'

// The default account behaves as a rule matching every github.com page, checked after all others
export function defaultRule(account: string): Rule {
  return { id: DEFAULT_RULE_ID, urlPattern: '^https://github\\.com/', account }
}

function fallbackRule(url: string, defaultAccount?: string): Rule | undefined {
  if (!defaultAccount || new RegExp(AUTH_PAGE_PATTERN).test(url)) {
    return undefined
  }
  return defaultRule(defaultAccount)
}

// The first matching rule wins
export function findPageRule(
  rules: Rule[],
  url: string,
  defaultAccount?: string,
): Rule | undefined {
  return (
    rules.find((rule) => new RegExp(rule.urlPattern).test(url)) ?? fallbackRule(url, defaultAccount)
  )
}

export type PageResult =
  | { kind: 'rule'; rule: Rule; position: number }
  | { kind: 'default'; account: string }
  | { kind: 'auth' }
  | { kind: 'none' }
  | { kind: 'unhandled' }

// Accepts a full URL, `github.com/...` or a bare path such as `/acme`
export function toGitHubUrl(input: string): string {
  const value = input.trim()
  if (value.startsWith('/')) {
    return `https://github.com${value}`
  }
  if (!/^[a-z]+:\/\//i.test(value)) {
    return `https://${value}`
  }
  return value
}

// Explains which account a page would use, mirroring findPageRule
export function explainPage(rules: Rule[], url: string, defaultAccount?: string): PageResult {
  if (!/^https:\/\/github\.com(\/|$)/.test(url)) {
    return { kind: 'unhandled' }
  }

  const position = rules.findIndex((rule) => new RegExp(rule.urlPattern).test(url))
  if (position !== -1) {
    return { kind: 'rule', rule: rules[position], position: position + 1 }
  }

  const fallback = fallbackRule(url, defaultAccount)
  if (fallback) {
    return { kind: 'default', account: fallback.account }
  }

  return defaultAccount ? { kind: 'auth' } : { kind: 'none' }
}

export function findRequestRule(
  rules: Rule[],
  url: string,
  defaultAccount?: string,
): Rule | undefined {
  return (
    rules.find((rule) => new RegExp(requestPattern(rule)).test(url)) ??
    fallbackRule(url, defaultAccount)
  )
}

export function cookieHeader(cookies: Cookies.Cookie[], account: string): string | null {
  if (!cookies.length) {
    return null
  }

  return cookies
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .concat(`${ACCOUNT_PARAM}=${account}`)
    .join('; ')
}

function dnrCondition(regexFilter: string): DeclarativeNetRequest.RuleConditionType {
  return {
    regexFilter,
    // requestDomains also matches subdomains, so exclude gist explicitly
    requestDomains: ['github.com'],
    excludedRequestDomains: ['gist.github.com'],
    resourceTypes: RESOURCE_TYPES,
  }
}

function setCookieRule(
  id: number,
  priority: number,
  rule: Rule,
  cookiesByAccount: Record<string, Cookies.Cookie[]>,
): DeclarativeNetRequest.Rule | undefined {
  const value = cookieHeader(cookiesByAccount[rule.account] ?? [], rule.account)
  if (!value) {
    return undefined
  }

  return {
    id,
    priority,
    action: {
      type: 'modifyHeaders',
      requestHeaders: [{ header: 'Cookie', operation: 'set', value }],
    },
    condition: dnrCondition(requestPattern(rule)),
  }
}

// Earlier rules get a higher priority so the first matching rule wins, as in the list.
// The default account sits below every rule, with sign-in pages allowed through above it.
// A rule whose account has no saved cookies leaves its requests untouched, so a lower rule
// or the default account can't send another account's cookies in its place.
export function toDnrRules(
  rules: Rule[],
  cookiesByAccount: Record<string, Cookies.Cookie[]>,
  defaultAccount?: string,
): DeclarativeNetRequest.Rule[] {
  const dnrRules: DeclarativeNetRequest.Rule[] = []

  for (const [index, rule] of rules.entries()) {
    const id = index + 1
    const priority = rules.length - index + 2
    dnrRules.push(
      setCookieRule(id, priority, rule, cookiesByAccount) ?? {
        id,
        priority,
        action: { type: 'allow' },
        condition: dnrCondition(requestPattern(rule)),
      },
    )
  }

  if (defaultAccount) {
    const dnrRule = setCookieRule(
      rules.length + 1,
      1,
      defaultRule(defaultAccount),
      cookiesByAccount,
    )
    if (dnrRule) {
      dnrRules.push(dnrRule, {
        id: rules.length + 2,
        priority: 2,
        action: { type: 'allow' },
        condition: dnrCondition(AUTH_PAGE_PATTERN),
      })
    }
  }

  return dnrRules
}
