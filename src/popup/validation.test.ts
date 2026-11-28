import { describe, expect, it } from 'vitest'
import { validateAccount, validateUrlPattern } from './validation'

describe('validateUrlPattern', () => {
  it('accepts a valid regex', () => {
    expect(validateUrlPattern('github\\.com/acme')).toEqual({ valid: true })
  })

  it('rejects empty and invalid patterns', () => {
    expect(validateUrlPattern('  ').valid).toBe(false)
    expect(validateUrlPattern('github.com/(').message).toBe('Invalid regular expression')
  })
})

describe('validateAccount', () => {
  it.each(['alice', 'a-b', 'a_b', 'A1'])('accepts %s', (account) => {
    expect(validateAccount(account).valid).toBe(true)
  })

  it.each(['', '-alice', 'alice-', 'a--b', 'a_-b', 'a b', 'alice&x'])('rejects %j', (account) => {
    expect(validateAccount(account).valid).toBe(false)
  })
})
