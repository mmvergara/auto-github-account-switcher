import { ChevronDown, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import accountService from '../../services/account'
import ruleService, { Rule } from '../../services/rule'
import RuleItem from './RuleItem'
import { Notice, PrimaryButton } from './ui'

export default function AutoSwitchRules() {
  const [rules, setRules] = useState<Rule[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [accounts, setAccounts] = useState<string[]>([])
  const [defaultAccount, setDefaultAccount] = useState('')

  useEffect(() => {
    ruleService.getAll().then(setRules)
    accountService.getAllNames().then(setAccounts)
    ruleService.getDefaultAccount().then((account) => setDefaultAccount(account ?? ''))
  }, [])

  async function changeDefaultAccount(event: React.ChangeEvent<HTMLSelectElement>) {
    const account = event.target.value
    await ruleService.setDefaultAccount(account || undefined)
    setDefaultAccount(account)
  }

  function startAdding() {
    setIsAdding(true)
  }

  function stopAdding() {
    setIsAdding(false)
  }

  async function addRule(rule: Rule) {
    await ruleService.add(rule)
    setRules(await ruleService.getAll())
    stopAdding()
  }

  async function updateRule(rule: Rule) {
    await ruleService.update(rule)
    setRules(await ruleService.getAll())
  }

  async function removeRule(rule: Rule) {
    await ruleService.remove(rule.id)
    setRules(await ruleService.getAll())
  }

  return (
    <div>
      <Notice>
        When the request URL path matches the regular expression, the account will be switched to
        the specified account automatically,{' '}
        <a
          href="https://github.com/mmvergara/auto-github-account-switcher#auto-switch-rules"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2"
        >
          see help
        </a>
        .
      </Notice>

      <label className="mb-4 flex items-center justify-between gap-2 text-sm">
        <span>
          <span className="font-medium">Default account</span>
          <span className="block text-xs text-neutral-500">Used on pages that match no rule</span>
        </span>
        <div className="relative w-36">
          <select
            className="w-full appearance-none rounded-md border border-neutral-300 bg-white py-1.5 pr-8 pl-2 text-sm outline-none focus:border-[#268535] focus:ring-2 focus:ring-[#268535]/30 dark:border-neutral-700 dark:bg-[#0e1119]"
            value={defaultAccount}
            onChange={changeDefaultAccount}
          >
            <option value="">None</option>
            {accounts.map((account) => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-neutral-500" />
        </div>
      </label>

      {(rules.length > 0 || isAdding) && (
        <div className="mb-4 flex flex-col gap-2">
          {rules.map((rule) => (
            <RuleItem key={rule.id} initialValue={rule} onDone={updateRule} onDelete={removeRule} />
          ))}
          {isAdding && <RuleItem mode="edit" onDone={addRule} onDelete={stopAdding} />}
        </div>
      )}

      <PrimaryButton onClick={startAdding} disabled={isAdding}>
        <Plus className="size-4" />
        Add a Rule
      </PrimaryButton>
    </div>
  )
}
