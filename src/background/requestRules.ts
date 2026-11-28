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

// The first matching rule wins
export function findPageRule(rules: Rule[], url: string): Rule | undefined {
  return rules.find((rule) => new RegExp(rule.urlPattern).test(url))
}

export function findRequestRule(rules: Rule[], url: string): Rule | undefined {
  return rules.find((rule) => new RegExp(requestPattern(rule)).test(url))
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

// Earlier rules get a higher priority so the first matching rule wins, as in the list.
// Rules whose account has no saved cookies are skipped.
export function toDnrRules(
  rules: Rule[],
  cookiesByAccount: Record<string, Cookies.Cookie[]>,
): DeclarativeNetRequest.Rule[] {
  const dnrRules: DeclarativeNetRequest.Rule[] = []

  for (const [index, rule] of rules.entries()) {
    const value = cookieHeader(cookiesByAccount[rule.account] ?? [], rule.account)
    if (!value) {
      continue
    }

    dnrRules.push({
      id: index + 1,
      priority: rules.length - index,
      action: {
        type: 'modifyHeaders',
        requestHeaders: [{ header: 'Cookie', operation: 'set', value }],
      },
      condition: {
        regexFilter: requestPattern(rule),
        // requestDomains also matches subdomains, so exclude gist explicitly
        requestDomains: ['github.com'],
        excludedRequestDomains: ['gist.github.com'],
        resourceTypes: RESOURCE_TYPES,
      },
    })
  }

  return dnrRules
}
