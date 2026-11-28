// Query param that tags a request with the account of the page that sent it
export const ACCOUNT_PARAM = '__account__'

// Fired by the page script when GitHub changes the URL without a full page load
export const LOCATION_CHANGE_EVENT = 'github-account-switcher:locationchange'

// Tag same-origin URLs with the account so the auto-switch rules keep using its cookies.
// Cross-origin URLs (api, uploads, CDNs) are left alone since the param can break them.
export function tagUrl(input: string | URL, origin: string, account?: string): string | URL {
  if (!account) {
    return input
  }

  const url = new URL(input, origin)
  if (url.origin !== origin || url.searchParams.has(ACCOUNT_PARAM)) {
    return input
  }

  url.searchParams.append(ACCOUNT_PARAM, account)
  return url
}

export function stripAccountParam(href: string): string {
  if (!href.includes(ACCOUNT_PARAM)) {
    return href
  }
  const url = new URL(href)
  url.searchParams.delete(ACCOUNT_PARAM)
  return url.href
}
