import { Check, Pencil, X } from 'lucide-react'
import { useState } from 'react'
import type { Account } from '../../services/account'
import { Rule } from '../../services/rule'
import { validateAccount, validateUrlPattern } from '../validation'
import AccountSelect from './AccountSelect'
import { IconButton } from './ui'

type Props = {
  accounts: Account[]
  initialValue?: Rule
  mode?: 'view' | 'edit'
  onDone: (rule: Rule) => void
  onDelete: (rule: Rule) => void
}

export default function RuleItem(props: Props) {
  const { accounts, initialValue, mode, onDone, onDelete } = props
  const [rule, setRule] = useState<Rule>(
    initialValue ?? { id: Date.now(), urlPattern: '', account: '' },
  )
  const [isEditing, setIsEditing] = useState(mode === 'edit')
  const [urlPatternValidation, setUrlPatternValidation] = useState<string>()
  const [accountValidation, setAccountValidation] = useState<string>()

  function handleEdit() {
    setIsEditing(true)
  }

  function validate() {
    const urlPatternValidation = validateUrlPattern(rule.urlPattern)
    const accountValidation = validateAccount(rule.account)

    setUrlPatternValidation(urlPatternValidation.message)
    setAccountValidation(accountValidation.message)

    return urlPatternValidation.valid && accountValidation.valid
  }

  function handleDone() {
    if (!validate()) {
      return
    }
    setIsEditing(false)
    onDone(rule)
  }

  function handleDelete() {
    setIsEditing(false)
    onDelete(rule)
  }

  function handleUrlPatternChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value
    const { message } = validateUrlPattern(value)
    setUrlPatternValidation(message)
    setRule({ ...rule, urlPattern: value })
  }

  function handleAccountChange(value: string) {
    const { message } = validateAccount(value)
    setAccountValidation(message)
    setRule({ ...rule, account: value })
  }

  return (
    <div className="flex items-start gap-2 rounded-lg border border-neutral-200 p-2 dark:border-neutral-800">
      <Field
        className="flex-1"
        placeholder="regular expression, e.g., /prefix-.+"
        error={urlPatternValidation}
        value={rule.urlPattern}
        onChange={handleUrlPatternChange}
        autoFocus={isEditing}
        disabled={!isEditing}
      />
      <AccountSelect
        className="w-44 shrink-0"
        accounts={accounts}
        placeholder="Account"
        error={accountValidation}
        value={rule.account}
        onChange={handleAccountChange}
        disabled={!isEditing}
      />
      <div className="flex shrink-0 pt-0.5">
        {isEditing ? (
          <IconButton title="Done" onClick={handleDone}>
            <Check className="size-4" />
          </IconButton>
        ) : (
          <IconButton title="Edit" onClick={handleEdit}>
            <Pencil className="size-4" />
          </IconButton>
        )}
        <IconButton tone="danger" title="Delete" onClick={handleDelete}>
          <X className="size-4" />
        </IconButton>
      </div>
    </div>
  )
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { error?: string }

function Field({ className = '', error, ...props }: FieldProps) {
  return (
    <div className={className}>
      <input
        type="text"
        className={`w-full rounded-md border bg-white px-2.5 py-1.5 font-mono text-sm outline-none transition-colors placeholder:font-sans placeholder:text-neutral-400 focus:ring-2 disabled:border-transparent disabled:bg-transparent dark:bg-neutral-900 dark:disabled:bg-transparent ${
          error
            ? 'border-red-400 focus:ring-red-500/30'
            : 'border-neutral-300 focus:border-blue-500 focus:ring-blue-500/30 dark:border-neutral-700'
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}
