import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Account } from '../../services/account'

type Props = {
  accounts: Account[]
  value: string
  onChange: (account: string) => void
  disabled?: boolean
  error?: string
  // Label of the empty choice; without it an account must be picked
  noneLabel?: string
  placeholder?: string
  className?: string
}

function avatarUrl(name: string, accounts: Account[]) {
  return (
    accounts.find((account) => account.name === name)?.avatarUrl ??
    `https://github.com/${name}.png?size=40`
  )
}

function AccountLabel({ name, accounts }: { name: string; accounts: Account[] }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <img
        src={avatarUrl(name, accounts)}
        alt=""
        className="size-5 shrink-0 rounded-full bg-neutral-200 dark:bg-neutral-800"
      />
      <span className="truncate">{name}</span>
    </span>
  )
}

export default function AccountSelect(props: Props) {
  const {
    accounts,
    value,
    onChange,
    disabled,
    error,
    noneLabel,
    placeholder,
    className = '',
  } = props
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) {
      return
    }
    function close(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  function pick(account: string) {
    onChange(account)
    setOpen(false)
  }

  // A rule may name an account that is no longer saved; keep it listed so it stays visible
  const names = accounts.map(({ name }) => name)
  if (value && !names.includes(value)) {
    names.push(value)
  }

  if (disabled) {
    return (
      <div className={`px-2.5 py-1.5 text-sm ${className}`}>
        {value ? <AccountLabel name={value} accounts={accounts} /> : noneLabel}
      </div>
    )
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        className={`flex w-full items-center justify-between gap-2 rounded-md border bg-white py-1.5 pr-2.5 pl-2 text-left text-sm outline-none transition-colors focus:ring-2 dark:bg-[#0e1119] ${
          error
            ? 'border-red-400 focus:ring-red-500/30'
            : 'border-neutral-300 focus:border-[#268535] focus:ring-[#268535]/30 dark:border-neutral-700'
        }`}
      >
        {value ? (
          <AccountLabel name={value} accounts={accounts} />
        ) : (
          <span className="truncate text-neutral-400">{noneLabel ?? placeholder}</span>
        )}
        <ChevronDown className="size-4 shrink-0 text-neutral-500" />
      </button>

      {open && (
        <ul className="absolute right-0 z-10 mt-1 max-h-56 w-full min-w-40 overflow-auto rounded-md border border-neutral-200 bg-white py-1 shadow-lg dark:border-neutral-700 dark:bg-[#0e1119]">
          {noneLabel !== undefined && (
            <Option selected={!value} onClick={() => pick('')}>
              <span className="text-neutral-500">{noneLabel}</span>
            </Option>
          )}
          {names.map((name) => (
            <Option key={name} selected={name === value} onClick={() => pick(name)}>
              <AccountLabel name={name} accounts={accounts} />
            </Option>
          ))}
          {names.length === 0 && (
            <li className="px-2.5 py-1.5 text-sm text-neutral-500">No saved accounts</li>
          )}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

type OptionProps = { selected: boolean; onClick: () => void; children: React.ReactNode }

function Option({ selected, onClick, children }: OptionProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
      >
        {children}
        {selected && <Check className="size-4 shrink-0 text-[#268535]" />}
      </button>
    </li>
  )
}
