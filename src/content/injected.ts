type FetchFn = typeof fetch

const ACCOUNT_PARAM = '__account__'

// Captured before patching so `instanceof` still works for requests the browser creates
const OriginalRequest = window.Request

function currentAccount() {
  return document.querySelector<HTMLMetaElement>('meta[name="user-login"]')?.content
}

// Tag same-origin URLs with the account so the auto-switch rules keep using its cookies.
// Cross-origin URLs (api, uploads, CDNs) are left alone since the param can break them.
function patchUrl(input: string | URL): string | URL {
  const account = currentAccount()
  if (!account) {
    return input
  }

  const url = new URL(input, window.location.origin)
  if (url.origin !== window.location.origin || url.searchParams.has(ACCOUNT_PARAM)) {
    return input
  }

  url.searchParams.append(ACCOUNT_PARAM, account)
  return url
}

function patchRequestInfo(input: RequestInfo | URL) {
  return input instanceof OriginalRequest ? input : patchUrl(input)
}

function stripAccountParam(href: string) {
  if (!href.includes(ACCOUNT_PARAM)) {
    return href
  }
  const url = new URL(href)
  url.searchParams.delete(ACCOUNT_PARAM)
  return url.href
}

function patchRequest() {
  class PatchedRequest extends OriginalRequest {
    constructor(input: RequestInfo | URL, init?: RequestInit) {
      super(patchRequestInfo(input), init)
    }
  }

  window.Request = PatchedRequest
}

function patchFetch() {
  const originalFetch = window.fetch
  const patchedFetch: FetchFn = async (input, options) => {
    const res = await originalFetch(patchRequestInfo(input), options)
    // Hide the param from GitHub's code without re-wrapping the response, which would
    // throw for opaque responses and lose `redirected`/`type`
    if (res.url.includes(ACCOUNT_PARAM)) {
      Object.defineProperty(res, 'url', { value: stripAccountParam(res.url) })
    }
    return res
  }
  window.fetch = patchedFetch
}

function init() {
  patchRequest()
  patchFetch()
}

init()
