<div align="center">

<img src="./public/img/logo.svg" width="120" alt="" />

# Auto GitHub Account Switcher

**Use several GitHub accounts in one browser, and let each URL pick the right one.**

Chrome · Edge · Brave · Firefox

</div>

---

## What it does

| | |
| --- | --- |
| **One-click switching** | Change accounts from the extension popup or from GitHub's avatar menu. |
| **Auto switching** | Write URL rules, and the matching account is used whenever you open a page. |
| **Stays local** | Account data never leaves your browser. Nothing is collected or sent anywhere. |

## Install

Get the latest `chrome.zip` or `firefox.zip` from [Releases](https://github.com/mmvergara/auto-github-account-switcher/releases), or [build it yourself](#development).

<details open>
<summary><b>Chrome, Edge, Brave</b></summary>

1. Unzip `chrome.zip`.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder.

</details>

<details open>
<summary><b>Firefox</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `firefox.zip`.

</details>

## Switching accounts

1. Sign in to GitHub. The extension saves the account automatically.
2. To add another, click **Login Another Account** in the popup, or **Add another account** in GitHub's avatar menu, and sign in.
3. Switch by clicking an account in the popup, or in the avatar menu at the top right of any GitHub page.

## Auto switch rules

A rule pairs a **URL pattern** (a regular expression) with an **account**. When a GitHub URL matches the pattern, the extension switches to that account.

To add one, open the popup, go to the **Auto Switch Rules** tab, and click **Add a Rule**.

### Example: personal and work accounts

Say your company's organizations look like `github.com/acme-*` and your work username is `you_acme`. A rule for your work account could use:

| Pattern | Matches |
| --- | --- |
| `/acme-.+?` | Any organization starting with `acme-` |
| `/.+?_acme` | Any user page ending in `_acme` |
| `/acme-.+?\|/.+?_acme` | Both of the above in one rule |

Pages that match no rule keep whichever account you're currently using, unless you pick a **Default account** at the top of the tab. With a default set, every page that matches no rule switches to it (sign-in pages excepted), so `github.com/acme-*` uses your work account and everything else uses your personal one.

## How it works

1. **Saving:** when you sign in, the extension stores that account's GitHub session cookies in its local storage.
2. **Switching:** picking an account puts its saved cookies back in the browser, so GitHub sees you as that user.
3. **Auto switching:** each GitHub URL you open is checked against your rules, and the extension switches if one matches.

## Development

Requires Node.js 20+ and [pnpm](https://pnpm.io/).

```bash
pnpm install
```

| Command | What it does | Output |
| --- | --- | --- |
| `pnpm dev` | Dev build with live reload (Chrome only) | `dist/` |
| `pnpm build` | Production build for Chrome and Firefox, plus zips | `dist/`, `dist_firefox/`, `release/` |
| `pnpm fmt` | Format the code with Prettier | |

- **Chrome:** load `dist/` with [Load unpacked](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).
- **Firefox:** there's no live reload. Run `pnpm build`, then load `dist_firefox/` as a [temporary add-on](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/) and reload it after each change.

## Credits

Originally created by [Kevin Yue (yuezk)](https://github.com/yuezk) as [github-account-switcher](https://github.com/yuezk/github-account-switcher).

## License

[MIT](./LICENSE)
