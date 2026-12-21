import type { Cookies } from 'webextension-polyfill'

// Turns a saved cookie into the details `cookies.set` accepts. `hostOnly` and `session` are
// read-only fields; a host-only cookie must be set without a domain or it becomes a domain cookie.
export function toSetDetails(cookie: Cookies.Cookie): Cookies.SetDetailsType {
  const { hostOnly, domain, session, ...rest } = cookie
  return {
    url: 'https://github.com',
    domain: hostOnly ? undefined : domain,
    ...rest,
  }
}

// An account expires when its `user_session` cookie does
export function sessionExpiresAt(cookies: Cookies.Cookie[]): Date | undefined {
  const session = cookies.find(({ name }) => name === 'user_session')
  return session?.expirationDate ? new Date(session.expirationDate * 1000) : undefined
}

// True when another saved account already owns this user_session token, meaning dotcom_user
// drifted out of sync with the active session cookie (e.g. from a cross-tab Set-Cookie header).
export function sessionBelongsToOtherAccount(
  accountName: string,
  sessionValue: string,
  savedAccounts: Array<{ name: string; cookies: Cookies.Cookie[] }>,
): boolean {
  return savedAccounts.some(
    ({ name, cookies }) =>
      name !== accountName &&
      cookies.some((c) => c.name === 'user_session' && c.value === sessionValue),
  )
}
