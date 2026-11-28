import type { Cookies } from 'webextension-polyfill'
import { describe, expect, it } from 'vitest'
import type { Rule } from '../services/rule'
import {
  AUTH_PAGE_PATTERN,
  cookieHeader,
  DEFAULT_RULE_ID,
  explainPage,
  findPageRule,
  findRequestRule,
  requestPattern,
  toDnrRules,
  toGitHubUrl,
} from './requestRules'

const cookie = (name: string, value: string) => ({ name, value }) as Cookies.Cookie

const work: Rule = { id: 1, urlPattern: 'github\\.com/acme', account: 'alice' }
const personal: Rule = { id: 2, urlPattern: 'github\\.com/', account: 'bob' }

describe('findPageRule', () => {
  it('matches the URL pattern against the full URL', () => {
    expect(findPageRule([work], 'https://github.com/acme/repo?tab=issues')).toBe(work)
    expect(findPageRule([work], 'https://github.com/other')).toBeUndefined()
  })

  it('picks the first matching rule', () => {
    expect(findPageRule([work, personal], 'https://github.com/acme')).toBe(work)
    expect(findPageRule([personal, work], 'https://github.com/acme')).toBe(personal)
  })
})

describe('findRequestRule', () => {
  it('matches a request tagged with the account even when the URL does not match', () => {
    expect(findRequestRule([work], 'https://github.com/notifications?__account__=alice')).toBe(work)
    expect(findRequestRule([work], 'https://github.com/x?a=1&__account__=alice&b=2')).toBe(work)
  })

  it('requires the tag to name the account exactly', () => {
    expect(findRequestRule([work], 'https://github.com/x?__account__=alice2')).toBeUndefined()
    expect(findRequestRule([work], 'https://github.com/x?__account__=malice')).toBeUndefined()
    expect(findRequestRule([work], 'https://github.com/x?x__account__=alice')).toBeUndefined()
  })

  it('uses the same pattern as the declarativeNetRequest rule', () => {
    expect(toDnrRules([work], { alice: [cookie('a', '1')] })[0].condition.regexFilter).toBe(
      requestPattern(work),
    )
  })
})

describe('cookieHeader', () => {
  it('joins the cookies and appends the account', () => {
    expect(
      cookieHeader([cookie('user_session', 's'), cookie('dotcom_user', 'alice')], 'alice'),
    ).toBe('user_session=s; dotcom_user=alice; __account__=alice')
  })

  it('returns null when the account has no cookies', () => {
    expect(cookieHeader([], 'alice')).toBeNull()
  })
})

describe('toDnrRules', () => {
  const cookies = { alice: [cookie('user_session', 'a')], bob: [cookie('user_session', 'b')] }

  it('gives earlier rules a higher priority so the first match wins', () => {
    const [first, second] = toDnrRules([work, personal], cookies)
    expect(first.priority).toBeGreaterThan(second.priority!)
  })

  it('lets requests for an account with no saved cookies through untouched', () => {
    const ghost: Rule = { id: 3, urlPattern: 'x', account: 'ghost' }
    const [ghostRule, workRule, fallback] = toDnrRules([ghost, work], cookies, 'bob')
    expect(ghostRule.action.type).toBe('allow')
    expect(ghostRule.condition.regexFilter).toBe(requestPattern(ghost))
    expect(ghostRule.priority).toBeGreaterThan(workRule.priority!)
    expect(ghostRule.priority).toBeGreaterThan(fallback.priority!)
    expect(workRule.action.requestHeaders?.[0].value).toBe('user_session=a; __account__=alice')
  })

  it('gives each rule a unique id', () => {
    const ids = toDnrRules([work, personal], cookies).map((rule) => rule.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => id >= 1)).toBe(true)
  })

  it('handles github.com only, not gist', () => {
    const { condition } = toDnrRules([work], cookies)[0]
    expect(condition.requestDomains).toEqual(['github.com'])
    expect(condition.excludedRequestDomains).toEqual(['gist.github.com'])
  })
})

describe('default account', () => {
  const cookies = { alice: [cookie('user_session', 'a')], bob: [cookie('user_session', 'b')] }

  it('is used when no rule matches', () => {
    const rule = findPageRule([work], 'https://github.com/other', 'bob')
    expect(rule).toMatchObject({ id: DEFAULT_RULE_ID, account: 'bob' })
  })

  it('loses to any matching rule', () => {
    expect(findPageRule([work], 'https://github.com/acme', 'bob')).toBe(work)
    expect(findRequestRule([work], 'https://github.com/x?__account__=alice', 'bob')).toBe(work)
  })

  it('leaves sign-in and sign-out pages alone', () => {
    for (const path of ['login', 'logout', 'session', 'sessions/two-factor', 'login?return_to=x']) {
      expect(findPageRule([], `https://github.com/${path}`, 'bob')).toBeUndefined()
    }
    expect(findPageRule([], 'https://github.com/loginfoo', 'bob')).toMatchObject({ account: 'bob' })
  })

  it('does nothing when unset', () => {
    expect(findPageRule([work], 'https://github.com/other')).toBeUndefined()
  })

  it('becomes the lowest-priority DNR rule, below an allow rule for sign-in pages', () => {
    const rules = toDnrRules([work], cookies, 'bob')
    const [userRule, fallback, allow] = rules
    expect(fallback.action.requestHeaders?.[0].value).toBe('user_session=b; __account__=bob')
    expect(allow.action.type).toBe('allow')
    expect(allow.condition.regexFilter).toBe(AUTH_PAGE_PATTERN)
    expect(userRule.priority).toBeGreaterThan(allow.priority!)
    expect(allow.priority).toBeGreaterThan(fallback.priority!)
    expect(new Set(rules.map((rule) => rule.id)).size).toBe(rules.length)
  })

  it('is skipped in DNR when the account has no cookies', () => {
    expect(toDnrRules([], cookies, 'ghost')).toHaveLength(0)
  })
})

describe('toGitHubUrl', () => {
  it('accepts paths, bare hosts and full URLs', () => {
    expect(toGitHubUrl(' /acme ')).toBe('https://github.com/acme')
    expect(toGitHubUrl('github.com/acme')).toBe('https://github.com/acme')
    expect(toGitHubUrl('https://github.com/acme')).toBe('https://github.com/acme')
  })
})

describe('explainPage', () => {
  it('names the first matching rule and its position', () => {
    expect(explainPage([personal, work], 'https://github.com/acme')).toEqual({
      kind: 'rule',
      rule: personal,
      position: 1,
    })
  })

  it('falls back to the default account, except on sign-in pages', () => {
    expect(explainPage([work], 'https://github.com/x', 'bob')).toEqual({
      kind: 'default',
      account: 'bob',
    })
    expect(explainPage([work], 'https://github.com/login', 'bob')).toEqual({ kind: 'auth' })
  })

  it('keeps the active account when nothing applies', () => {
    expect(explainPage([work], 'https://github.com/x')).toEqual({ kind: 'none' })
  })

  it('ignores other sites and subdomains', () => {
    expect(explainPage([personal], 'https://gist.github.com/x', 'bob')).toEqual({
      kind: 'unhandled',
    })
    expect(explainPage([personal], 'https://github.company.com/x', 'bob')).toEqual({
      kind: 'unhandled',
    })
  })
})
