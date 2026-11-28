<div align="center">

<img src="./public/img/logo.svg" width="120" alt="Auto GitHub Account Switcher logo" />

# Auto GitHub Account Switcher

**Switch between multiple GitHub accounts in one browser, without logging out.**<br />
Keep work and personal GitHub accounts apart, and let each URL pick the right one automatically.

[![Latest release](https://img.shields.io/github/v/release/mmvergara/auto-github-account-switcher?label=release&color=268535)](https://github.com/mmvergara/auto-github-account-switcher/releases/latest)
[![CI](https://github.com/mmvergara/auto-github-account-switcher/actions/workflows/ci.yml/badge.svg)](https://github.com/mmvergara/auto-github-account-switcher/actions/workflows/ci.yml)
[![Downloads](https://img.shields.io/github/downloads/mmvergara/auto-github-account-switcher/total?color=268535)](https://github.com/mmvergara/auto-github-account-switcher/releases)
[![License: MIT](https://img.shields.io/github/license/mmvergara/auto-github-account-switcher?color=268535)](./LICENSE)
[![Stars](https://img.shields.io/github/stars/mmvergara/auto-github-account-switcher?style=flat&color=268535)](https://github.com/mmvergara/auto-github-account-switcher/stargazers)

![Chrome](https://img.shields.io/badge/Chrome-supported-4285F4?logo=googlechrome&logoColor=white)
![Edge](https://img.shields.io/badge/Edge-supported-0078D7?logo=microsoftedge&logoColor=white)
![Brave](https://img.shields.io/badge/Brave-supported-FB542B?logo=brave&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-supported-FF7139?logo=firefoxbrowser&logoColor=white)

<a href="https://mmvergara.github.io/auto-github-account-switcher/"><img src="./site/assets/og.png" width="840" alt="Auto GitHub Account Switcher popup showing auto switch rules, a default account and the URL tester" /></a>

[Install](#install) · [Features](#features) · [Auto switch rules](#auto-switch-rules) · [FAQ](#faq)

</div>

---

## Why

GitHub signs you in to one account per browser. If you have a personal account and a work account, you end up logging out and back in, juggling browser profiles, or opening private windows.

**Auto GitHub Account Switcher** is a free, open source browser extension that saves each GitHub login and swaps between them in one click. Add URL rules and it switches for you: `github.com/your-company` opens as your work account, everything else as your personal one.

## Features

- **One-click account switching** from the extension popup or from GitHub's own avatar menu.
- **Auto switch rules**: match a URL with a regular expression and the right account is used whenever you open that page.
- **Default account**: pages that match no rule switch back to the account you choose.
- **Rule tester**: paste any GitHub URL to see which account it will use, and why.
- **Account avatars** in the popup, in rule pickers and as the toolbar icon, so you always know who you're signed in as.
- **Private by design**: account data stays in your browser's local extension storage. Nothing is collected or sent anywhere.
- **Chrome, Edge, Brave and Firefox** from one codebase (Manifest V3).

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./site/assets/accounts.webp" alt="Accounts tab listing three saved GitHub accounts, one marked active" />
      <br /><b>Switch in one click</b>
    </td>
    <td align="center" width="50%">
      <img src="./site/assets/rules.webp" alt="Auto switch rules tab with a default account, two rules and the URL tester" />
      <br /><b>Auto switch by URL</b>
    </td>
  </tr>
</table>

## Install

Download the latest `chrome.zip` or `firefox.zip` from [**Releases**](https://github.com/mmvergara/auto-github-account-switcher/releases/latest), or [build it yourself](#development).

<details open>
<summary><b>Chrome, Edge, Brave</b></summary>

1. Unzip `chrome.zip`.
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder.

</details>

<details open>
<summary><b>Firefox</b></summary>

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `firefox.zip`.

</details>

## Usage

### Switch accounts

1. Sign in to GitHub. The extension saves the account automatically.
2. To add another, click **Login Another Account** in the popup, or **Add another account** in GitHub's avatar menu, and sign in.
3. Switch by clicking an account in the popup, or in the avatar menu at the top right of any GitHub page.

### Auto switch rules

A rule pairs a **URL pattern** (a regular expression, matched against the full URL) with an **account**. Opening a page that matches switches to that account. Rules are checked top to bottom and the first match wins.

To add one, open the popup, go to the **Auto Switch Rules** tab, and click **Add a Rule**.

#### Example: work and personal accounts

Say your company's organizations look like `github.com/acme-*` and your work username is `you_acme`:

| Pattern                | Matches                                |
| ---------------------- | -------------------------------------- |
| `/acme-.+?`            | Any organization starting with `acme-` |
| `/.+?_acme`            | Any user page ending in `_acme`        |
| `/acme-.+?\|/.+?_acme` | Both of the above in one rule          |

#### Default account

Pages that match no rule keep whichever account you're using, unless you pick a **Default account** at the top of the tab. With a default set, every page that matches no rule switches to it (sign-in pages excepted). So `github.com/acme-*` uses your work account and everything else uses your personal one.

Not sure what a URL will do? Paste it into **Test a URL** in the same tab.

## How it works

1. **Saving:** when you sign in, the extension stores that account's GitHub session cookies in local extension storage.
2. **Switching:** picking an account puts its saved cookies back in the browser, so GitHub sees you as that user.
3. **Auto switching:** each GitHub page you open, including GitHub's in-page navigation, is checked against your rules, and the extension switches if one matches.

Only `github.com` itself is handled. Subdomains such as `gist.github.com` keep their own sessions.

## FAQ

<details>
<summary><b>How do I use two GitHub accounts in the same browser?</b></summary>

Install the extension, sign in to your first account, then use **Add another account** and sign in to the second. Both are saved, and you can switch between them in one click without logging out.

</details>

<details>
<summary><b>Can GitHub switch accounts automatically by organization or repository?</b></summary>

Yes. Add an auto switch rule whose pattern matches the organization, for example `/my-company`, and pick the account. Set a default account for every other page.

</details>

<details>
<summary><b>Is it safe? Where are my accounts stored?</b></summary>

Session cookies are kept in your browser's local extension storage and never leave your machine. The extension has no server, no analytics and no tracking. The code is open source, so you can check it yourself.

</details>

<details>
<summary><b>Why do I have to sign in again sometimes?</b></summary>

A saved account lasts as long as GitHub's session for it. When GitHub expires the session, sign in to that account again and the extension saves the new one.

</details>

<details>
<summary><b>Does it work with GitHub Enterprise or gist.github.com?</b></summary>

No. Only `github.com` is supported. Subdomains like `gist.github.com` keep their own sessions on purpose.

</details>

## Development

Requires Node.js 20+ and [pnpm](https://pnpm.io/).

```bash
pnpm install
```

| Command                  | What it does                                       | Output                               |
| ------------------------ | -------------------------------------------------- | ------------------------------------ |
| `pnpm dev`               | Dev build with live reload (Chrome only)           | `dist/`                              |
| `pnpm build`             | Production build for Chrome and Firefox, plus zips | `dist/`, `dist_firefox/`, `release/` |
| `pnpm test`              | Unit tests (Vitest)                                |                                      |
| `pnpm exec tsc --noEmit` | Type check                                         |                                      |
| `pnpm exec eslint .`     | Lint                                               |                                      |
| `pnpm fmt`               | Format with Prettier                               |                                      |

- **Chrome:** load `dist/` with [Load unpacked](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).
- **Firefox:** there's no live reload. Run `pnpm build`, then load `dist_firefox/` as a [temporary add-on](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/) and reload it after each change.

## Credits and license

Originally created by [Kevin Yue (yuezk)](https://github.com/yuezk) as [github-account-switcher](https://github.com/yuezk/github-account-switcher).

Released under the [MIT License](./LICENSE).
