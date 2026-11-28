import { describe, expect, it } from 'vitest'
import { stripAccountParam, tagUrl } from './accountTag'

const origin = 'https://github.com'

describe('tagUrl', () => {
  it('tags same-origin URLs, relative or absolute', () => {
    expect(String(tagUrl('/notifications', origin, 'alice'))).toBe(
      'https://github.com/notifications?__account__=alice',
    )
    expect(String(tagUrl('https://github.com/x?a=1', origin, 'alice'))).toBe(
      'https://github.com/x?a=1&__account__=alice',
    )
  })

  it('leaves cross-origin URLs alone', () => {
    expect(tagUrl('https://api.github.com/user', origin, 'alice')).toBe(
      'https://api.github.com/user',
    )
  })

  it('does not tag twice', () => {
    const input = '/x?__account__=bob'
    expect(tagUrl(input, origin, 'alice')).toBe(input)
  })

  it('leaves the URL alone when no account is signed in', () => {
    expect(tagUrl('/x', origin, undefined)).toBe('/x')
  })
})

describe('stripAccountParam', () => {
  it('removes the tag and keeps the rest of the URL', () => {
    const tagged = String(tagUrl('https://github.com/x?a=1#top', origin, 'alice'))
    expect(stripAccountParam(tagged)).toBe('https://github.com/x?a=1#top')
  })

  it('returns untagged URLs unchanged', () => {
    expect(stripAccountParam('https://github.com/x?a=1')).toBe('https://github.com/x?a=1')
  })
})
