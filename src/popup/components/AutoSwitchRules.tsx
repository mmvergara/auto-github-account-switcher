import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import ruleService, { Rule } from '../../services/rule'
import RuleItem from './RuleItem'
import { Notice, PrimaryButton } from './ui'

export default function AutoSwitchRules() {
  const [rules, setRules] = useState<Rule[]>([])
  const [isAdding, setIsAdding] = useState(false)

  useEffect(() => {
    ruleService.getAll().then(setRules)
  }, [])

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
