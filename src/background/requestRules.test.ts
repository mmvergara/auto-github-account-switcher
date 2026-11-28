import type { Cookies } from 'webextension-polyfill'
import { describe, expect, it } from 'vitest'
import type { Rule } from '../services/rule'
import {
  cookieHeader,
  findPageRule,
  findRequestRule,
  requestPattern,
  toDnrRules,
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

  it('skips rules whose account has no saved cookies', () => {
    const ghost: Rule = { id: 3, urlPattern: 'x', account: 'ghost' }
    const rules = toDnrRules([ghost, work], cookies)
    expect(rules).toHaveLength(1)
    expect(rules[0].action.requestHeaders?.[0].value).toBe('user_session=a; __account__=alice')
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
