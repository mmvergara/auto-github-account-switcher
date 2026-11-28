import { LogIn, UserPlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import browser, { Tabs } from 'webextension-polyfill'
import accountService, { Account } from '../../services/account'
import cookie from '../../services/cookie'
import rule from '../../services/rule'
import { IconButton, Notice, PrimaryButton } from './ui'
import { isGitHubUrl, isNormalGitHubUrl, removeAccount } from '../../shared'

function GitHubAvatar({ account }: { account: Account }) {
  const { name, active } = account
  const avatarUrl = account.avatarUrl ?? `https://github.com/${name}.png?size=100`

  return (
    <div className="relative shrink-0">
      <img
        src={avatarUrl}
        alt=""
        className="size-9 rounded-full border border-neutral-200 dark:border-neutral-700"
      />
      {active && (
        <span className="absolute -right-0.5 -bottom-0.5 flex size-3">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#268535] opacity-75" />
          <span className="relative inline-flex size-3 rounded-full border-2 border-white bg-[#268535] dark:border-[#0e1119]" />
        </span>
      )}
    </div>
  )
}

async function getCurrentTab(): Promise<Tabs.Tab | undefined> {
  const queryOptions = { active: true, lastFocusedWindow: true }
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  const [tab] = await browser.tabs.query(queryOptions)
  return tab
}

export default function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([])

  useEffect(() => {
    accountService.getAll().then(setAccounts)
  }, [])

  async function handleLogin() {
    await cookie.clear()

    const tab = await getCurrentTab()
    const rules = await rule.getAll()

    if (tab?.id !== undefined && isNormalGitHubUrl(tab.url, rules)) {
      await browser.tabs.update(tab.id, {
        url: `https://github.com/login?return_to=${encodeURIComponent(tab.url ?? '')}`,
      })
    } else if (tab?.id !== undefined && isGitHubUrl(tab.url)) {
      await browser.tabs.update(tab.id, { url: 'https://github.com/login' })
    } else {
      await browser.tabs.create({ url: 'https://github.com/login' })
    }

    window.close()
  }

  async function handleSwitch(username: string) {
    await accountService.switchTo(username)

    const tab = await getCurrentTab()
    const rules = await rule.getAll()

    // If the current tab is a normal GitHub page, reload it.
    if (tab?.id !== undefined && isNormalGitHubUrl(tab.url, rules)) {
      await browser.tabs.reload(tab.id)
    } else if (tab?.id !== undefined && isGitHubUrl(tab.url)) {
      await browser.tabs.update(tab.id, { url: 'https://github.com' })
    } else {
      await browser.tabs.create({ url: 'https://github.com' })
    }

    window.close()
  }

  async function handleRemove(accountName: string) {
    await removeAccount(accountName)
    setAccounts(accounts.filter((account) => account.name !== accountName))
  }

  return (
    <div>
      <Notice>You can manage your logged in accounts here.</Notice>
      {accounts.length > 0 ? (
        <ul className="mb-4 divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {accounts.map((account) => (
            <li key={account.name} className="flex items-center gap-3 px-3 py-2.5">
              <GitHubAvatar account={account} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold">{account.name}</span>
                  {account.active && (
                    <span className="rounded-full bg-[#268535]/10 px-2 py-0.5 text-[10px] font-medium text-[#268535] dark:bg-[#268535]/25 dark:text-green-400">
                      Active
                    </span>
                  )}
                </div>
                {account.expiresAt && (
                  <div className="truncate text-xs text-neutral-500">
                    Expires at {account.expiresAt.toLocaleString()}
                  </div>
                )}
              </div>
              <IconButton
                title={`Switch to ${account.name}`}
                disabled={account.active}
                onClick={() => handleSwitch(account.name)}
              >
                <LogIn className="size-4" />
              </IconButton>
              <IconButton
                tone="danger"
                title={`Remove ${account.name}`}
                onClick={() => handleRemove(account.name)}
              >
                <X className="size-4" />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 rounded-lg border border-dashed border-neutral-300 px-3 py-6 text-center text-sm text-neutral-500 dark:border-neutral-700">
          No accounts yet. Log in to GitHub to add one.
        </p>
      )}
      <PrimaryButton onClick={handleLogin}>
        <UserPlus className="size-4" />
        Login Another Account
      </PrimaryButton>
    </div>
  )
}
