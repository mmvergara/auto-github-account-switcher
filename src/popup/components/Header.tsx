import { useState } from 'react'
import logo from '../../assets/logo.svg'
import { GitHubIcon } from './ui'

export default function Header() {
  const [active, setActive] = useState(false)

  return (
    <header className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800 dark:bg-[#0e1119]">
      <img
        src={logo}
        alt=""
        onClick={() => setActive(!active)}
        className={`size-8 cursor-pointer transition-transform duration-500 ease-in-out ${
          active ? '-rotate-[3600deg]' : ''
        }`}
      />
      <h1 className="flex-1 text-base font-semibold">Auto GitHub Account Switcher</h1>
      <a
        href="https://github.com/mmvergara/auto-github-account-switcher"
        target="_blank"
        rel="noreferrer"
        title="View on GitHub"
        className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
      >
        <GitHubIcon className="size-5" />
      </a>
    </header>
  )
}
