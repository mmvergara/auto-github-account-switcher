import { useEffect, useState } from 'react'
import browser from 'webextension-polyfill'
import { explainPage, toGitHubUrl } from '../../background/requestRules'
import type { Rule } from '../../services/rule'

type Props = { rules: Rule[]; defaultAccount: string }

function describe(rules: Rule[], input: string, defaultAccount: string) {
  if (!input.trim()) {
    return null
  }
  const result = explainPage(rules, toGitHubUrl(input), defaultAccount || undefined)
  switch (result.kind) {
    case 'rule':
      return (
        <>
          Uses <b>{result.rule.account}</b>, from rule {result.position} (
          <code>{result.rule.urlPattern}</code>)
        </>
      )
    case 'default':
      return (
        <>
          Uses <b>{result.account}</b>, the default account
        </>
      )
    case 'auth':
      return 'Sign-in page: keeps the active account'
    case 'none':
      return 'No rule matches: keeps the active account'
    case 'unhandled':
      return 'Only github.com pages are switched'
  }
}

export default function UrlTester({ rules, defaultAccount }: Props) {
  const [url, setUrl] = useState('')

  // Start from the current tab when it is a GitHub page
  useEffect(() => {
    browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
      if (tab?.url?.startsWith('https://github.com')) {
        setUrl(tab.url)
      }
    })
  }, [])

  const description = describe(rules, url, defaultAccount)

  return (
    <div className="mb-4">
      <label className="text-sm font-medium" htmlFor="url-tester">
        Test a URL
      </label>
      <input
        id="url-tester"
        type="text"
        placeholder="https://github.com/acme or /acme"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 font-mono text-sm outline-none placeholder:font-sans placeholder:text-neutral-400 focus:border-[#268535] focus:ring-2 focus:ring-[#268535]/30 dark:border-neutral-700 dark:bg-[#0e1119]"
      />
      <p
        role="status"
        className="mt-1 text-xs break-all text-neutral-600 empty:hidden dark:text-neutral-400"
      >
        {description}
      </p>
    </div>
  )
}
