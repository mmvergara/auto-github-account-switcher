type Validation = { valid: boolean; message?: string }

function isValidRegex(regex: string) {
  try {
    new RegExp(regex)
    return true
  } catch {
    return false
  }
}

// GitHub usernames: letters, digits, `-` and `_`, not at either end and never doubled
function isValidAccount(account: string) {
  return /^(?![-_])(?!.*[-_]{2})[A-Za-z0-9_-]+(?<![-_])$/.test(account)
}

export function validateUrlPattern(urlPattern: string): Validation {
  if (urlPattern.trim() === '') {
    return { valid: false, message: 'URL pattern is required' }
  }

  if (!isValidRegex(urlPattern)) {
    return { valid: false, message: 'Invalid regular expression' }
  }

  return { valid: true }
}

export function validateAccount(account: string): Validation {
  if (account.trim() === '') {
    return { valid: false, message: 'Account is required' }
  }

  if (!isValidAccount(account)) {
    return { valid: false, message: 'Invalid account' }
  }

  return { valid: true }
}
