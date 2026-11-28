import { Check, ChevronDown, ChevronUp, Pencil, TriangleAlert, X } from 'lucide-react'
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
  onMoveUp?: () => void
  onMoveDown?: () => void
}

export default function RuleItem(props: Props) {
  const { accounts, initialValue, mode, onDone, onDelete, onMoveUp, onMoveDown } = props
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

  // A rule for an account that isn't saved would sign the user out on matching pages
  const isMissingAccount =
    !isEditing && !!rule.account && !accounts.some(({ name }) => name === rule.account)

  return (
    <div
      className={`rounded-lg border p-2 ${
        isMissingAccount
          ? 'border-red-300 dark:border-red-900/70'
          : 'border-neutral-200 dark:border-neutral-800'
      }`}
    >
      <div className="flex items-start gap-2">
        {initialValue && !isEditing && (
          <div className="flex shrink-0 flex-col">
            <MoveButton title="Move up" onClick={onMoveUp}>
              <ChevronUp className="size-3.5" />
            </MoveButton>
            <MoveButton title="Move down" onClick={onMoveDown}>
              <ChevronDown className="size-3.5" />
            </MoveButton>
          </div>
        )}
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
          className="w-40 shrink-0"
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
      {isMissingAccount && (
        <p className="mt-1.5 flex items-center gap-1.5 px-1 text-xs text-red-600 dark:text-red-400">
          <TriangleAlert className="size-3.5 shrink-0" />
          {rule.account} isn't saved. Matching pages will sign you out until you sign in to it.
        </p>
      )}
    </div>
  )
}

type MoveButtonProps = { title: string; onClick?: () => void; children: React.ReactNode }

function MoveButton({ title, onClick, children }: MoveButtonProps) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={!onClick}
      className="rounded p-0.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 disabled:pointer-events-none disabled:opacity-30 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
    >
      {children}
    </button>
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
