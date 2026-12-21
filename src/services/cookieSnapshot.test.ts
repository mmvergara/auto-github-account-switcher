import type { Cookies } from 'webextension-polyfill'
import { describe, expect, it } from 'vitest'
import { sessionBelongsToOtherAccount, sessionExpiresAt, toSetDetails } from './cookieSnapshot'

const base = {
  name: 'user_session',
  value: 's',
  domain: 'github.com',
  path: '/',
  secure: true,
  httpOnly: true,
  session: false,
  storeId: '0',
  firstPartyDomain: '',
} as Cookies.Cookie

describe('toSetDetails', () => {
  it('drops the domain for host-only cookies', () => {
    const details = toSetDetails({ ...base, hostOnly: true })
    expect(details.domain).toBeUndefined()
    expect(details.url).toBe('https://github.com')
  })

  it('keeps the domain for domain cookies', () => {
    expect(toSetDetails({ ...base, domain: '.github.com', hostOnly: false }).domain).toBe(
      '.github.com',
    )
  })

  it('strips the read-only fields cookies.set rejects', () => {
    const details = toSetDetails({ ...base, hostOnly: true })
    expect(details).not.toHaveProperty('hostOnly')
    expect(details).not.toHaveProperty('session')
    expect(details).toMatchObject({ name: 'user_session', value: 's', path: '/', secure: true })
  })
})

describe('sessionExpiresAt', () => {
  it('reads the user_session expiry, given in seconds', () => {
    const cookies = [
      { ...base, name: 'other', expirationDate: 1 },
      { ...base, expirationDate: 1_800_000_000 },
    ]
    expect(sessionExpiresAt(cookies)).toEqual(new Date(1_800_000_000_000))
  })

  it('is undefined without a user_session cookie or expiry', () => {
    expect(sessionExpiresAt([])).toBeUndefined()
    expect(sessionExpiresAt([base])).toBeUndefined()
  })
})

describe('sessionBelongsToOtherAccount', () => {
  const saved = [
    { name: 'alice', cookies: [{ ...base, value: 'tok-alice' }] },
    { name: 'bob', cookies: [{ ...base, value: 'tok-bob' }] },
  ]

  it('returns true when another account owns the same user_session value', () => {
    expect(sessionBelongsToOtherAccount('alice', 'tok-bob', saved)).toBe(true)
  })

  it('returns false for the account that owns the session or for a brand-new session', () => {
    expect(sessionBelongsToOtherAccount('alice', 'tok-alice', saved)).toBe(false)
    expect(sessionBelongsToOtherAccount('alice', 'tok-new', saved)).toBe(false)
    expect(sessionBelongsToOtherAccount('carol', 'tok-new', saved)).toBe(false)
  })
})
