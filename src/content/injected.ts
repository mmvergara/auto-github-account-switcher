import { ACCOUNT_PARAM, stripAccountParam, tagUrl } from './accountTag'

type FetchFn = typeof fetch

// Captured before patching so `instanceof` still works for requests the browser creates
const OriginalRequest = window.Request

function currentAccount() {
  return document.querySelector<HTMLMetaElement>('meta[name="user-login"]')?.content
}

function patchRequestInfo(input: RequestInfo | URL) {
  return input instanceof OriginalRequest
    ? input
    : tagUrl(input, window.location.origin, currentAccount())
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
