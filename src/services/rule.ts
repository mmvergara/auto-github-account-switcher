import storage from './storage'

export type Rule = {
  id: number
  urlPattern: string
  account: string
}

async function getAll(): Promise<Rule[]> {
  const rules = await storage.get<Rule[]>('rules')
  return rules || []
}

async function add(rule: Rule) {
  await storage.update<Rule[]>('rules', (rules = []) => {
    return [...rules, rule]
  })
}

async function update(rule: Rule) {
  await storage.update<Rule[]>('rules', (rules = []) => {
    return rules.map((r) => (r.id === rule.id ? rule : r))
  })
}

async function remove(id: number) {
  await storage.update<Rule[]>('rules', (rules = []) => {
    return rules.filter((rule) => rule.id !== id)
  })
}

async function getDefaultAccount(): Promise<string | undefined> {
  return (await storage.get<string>('defaultAccount')) || undefined
}

async function setDefaultAccount(account?: string) {
  await storage.set('defaultAccount', account ?? '')
}

export default {
  getAll,
  getDefaultAccount,
  setDefaultAccount,
  add,
  update,
  remove,
}
