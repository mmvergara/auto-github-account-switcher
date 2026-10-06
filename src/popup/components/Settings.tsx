import { ListChecks, Users } from 'lucide-react'
import { useState } from 'react'
import Accounts from './Accounts'
import AutoSwitchRules from './AutoSwitchRules'

type TabValue = 'rules' | 'accounts'

const tabs = [
  { value: 'accounts', label: 'Accounts', Icon: Users },
  { value: 'rules', label: 'Auto Switch Rules', Icon: ListChecks },
] as const

export default function Settings() {
  const [value, setValue] = useState<TabValue>('accounts')

  return (
    <>
      <nav className="flex gap-1 border-b border-neutral-200 px-2 dark:border-neutral-800">
        {tabs.map(({ value: tab, label, Icon }) => (
          <button
            key={tab}
            type="button"
            onClick={() => setValue(tab)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
              value === tab
                ? 'border-orange-500 text-neutral-900 dark:text-neutral-100'
                : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </nav>
      <section className="p-4">{value === 'accounts' ? <Accounts /> : <AutoSwitchRules />}</section>
    </>
  )
}
