import browser, { Action } from 'webextension-polyfill'

const ACCENT = '#268535'
const ICON_SIZES = [16, 32] as const
const DEFAULT_ICON = { 16: 'img/logo-16.png', 32: 'img/logo-32.png' }

// Only the latest call may update the icon, so a slow avatar load can't overwrite a newer switch
let latestUpdate = 0

function getAction() {
  return browser.action || browser.browserAction
}

async function setBadgeText(text: string) {
  const action = getAction()
  await action.setBadgeText({ text })
  await action.setBadgeBackgroundColor({ color: ACCENT })
  action.setBadgeTextColor({ color: '#fff' })
}

async function loadBitmap(url: string): Promise<ImageBitmap> {
  const res = await fetch(url, { credentials: 'omit' })
  if (!res.ok) {
    throw new Error(`Failed to load ${url}: ${res.status}`)
  }
  return createImageBitmap(await res.blob())
}

// The account's avatar as a full-size circle in a thin accent ring
function drawIcon(avatar: ImageBitmap, size: number): ImageData {
  const ctx = new OffscreenCanvas(size, size).getContext('2d')!

  const radius = size / 2
  const ring = size / 16
  const center = radius

  ctx.beginPath()
  ctx.arc(center, center, radius, 0, Math.PI * 2)
  ctx.fillStyle = ACCENT
  ctx.fill()

  const inner = radius - ring
  ctx.beginPath()
  ctx.arc(center, center, inner, 0, Math.PI * 2)
  ctx.clip()
  ctx.drawImage(avatar, center - inner, center - inner, inner * 2, inner * 2)

  return ctx.getImageData(0, 0, size, size)
}

async function buildIcon(account: string): Promise<Record<string, Action.ImageDataType>> {
  const avatar = await loadBitmap(`https://github.com/${account}.png?size=64`)
  return Object.fromEntries(
    ICON_SIZES.map((size) => [size, drawIcon(avatar, size) as Action.ImageDataType]),
  )
}

// Shows the active account's avatar on the toolbar icon, or its initials if the avatar can't load
export async function showAccount(account: string) {
  const update = ++latestUpdate
  const action = getAction()

  try {
    const imageData = await buildIcon(account)
    if (update !== latestUpdate) {
      return
    }
    await action.setIcon({ imageData })
    await setBadgeText('')
  } catch (error) {
    console.warn('Failed to draw the avatar icon, showing initials instead', error)
    if (update !== latestUpdate) {
      return
    }
    await action.setIcon({ path: DEFAULT_ICON })
    await setBadgeText(account.slice(0, 2))
  }
}

export async function showSignedOut() {
  ++latestUpdate
  await getAction().setIcon({ path: DEFAULT_ICON })
  await setBadgeText('...')
}
