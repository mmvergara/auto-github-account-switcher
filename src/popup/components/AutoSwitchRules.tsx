import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import accountService, { Account } from '../../services/account'
import ruleService, { Rule } from '../../services/rule'
import AccountSelect from './AccountSelect'
import RuleItem from './RuleItem'
import UrlTester from './UrlTester'
import { Notice, PrimaryButton } from './ui'

export default function AutoSwitchRules() {
  const [rules, setRules] = useState<Rule[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [defaultAccount, setDefaultAccount] = useState('')

  useEffect(() => {
    ruleService.getAll().then(setRules)
    accountService.getAll().then(setAccounts)
    ruleService.getDefaultAccount().then((account) => setDefaultAccount(account ?? ''))
  }, [])

  async function changeDefaultAccount(account: string) {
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

  async function moveRule(rule: Rule, offset: number) {
    await ruleService.move(rule.id, offset)
    setRules(await ruleService.getAll())
  }

  async function removeRule(rule: Rule) {
    await ruleService.remove(rule.id)
    setRules(await ruleService.getAll())
  }

  return (
    <div>
      <Notice>
        Opening a page whose full URL matches a rule's regular expression switches to that rule's
        account. Rules are checked top to bottom and the first match wins. Pages that match no rule
        use the default account, if one is set.{' '}
        <a
          href="https://github.com/mmvergara/auto-github-account-switcher#auto-switch-rules"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline underline-offset-2"
        >
          See help
        </a>
        .
      </Notice>

      <div className="mb-4 flex items-center justify-between gap-2 text-sm">
        <span>
          <span className="font-medium">Default account</span>
          <span className="block text-xs text-neutral-500">Used on pages that match no rule</span>
        </span>
        <AccountSelect
          className="w-44"
          accounts={accounts}
          value={defaultAccount}
          onChange={changeDefaultAccount}
          noneLabel="None"
        />
      </div>

      {(rules.length > 0 || isAdding) && (
        <div className="mb-4 flex flex-col gap-2">
          {rules.map((rule, index) => (
            <RuleItem
              key={rule.id}
              accounts={accounts}
              initialValue={rule}
              onMoveUp={index > 0 ? () => moveRule(rule, -1) : undefined}
              onMoveDown={index < rules.length - 1 ? () => moveRule(rule, 1) : undefined}
              onDone={updateRule}
              onDelete={removeRule}
            />
          ))}
          {isAdding && (
            <RuleItem accounts={accounts} mode="edit" onDone={addRule} onDelete={stopAdding} />
          )}
        </div>
      )}

      <UrlTester rules={rules} defaultAccount={defaultAccount} />

      <PrimaryButton onClick={startAdding} disabled={isAdding}>
        <Plus className="size-4" />
        Add a Rule
      </PrimaryButton>
    </div>
  )
}
