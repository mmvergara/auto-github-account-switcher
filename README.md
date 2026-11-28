<div align="center">

# GitHub Account Auto Switcher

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

Get the latest `chrome.zip` or `firefox.zip` from [Releases](https://github.com/mmvergara/github-account-auto-switcher/releases), or [build it yourself](./DEVELOPMENT.md).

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
2. To add another, click **Login Another Account** in the popup (or **Add another account** in GitHub's avatar menu) and sign in.
3. Open the popup and click the account you want to use.

You can also switch without the popup: click your avatar in the top-right corner of any GitHub page and pick an account there.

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

Every other page keeps using your personal account.

## How it works

1. **Saving:** when you sign in, the extension stores that account's GitHub session cookies in its local storage.
2. **Switching:** picking an account puts its saved cookies back in the browser, so GitHub sees you as that user.
3. **Auto switching:** each GitHub URL you open is checked against your rules, and the extension switches if one matches.

## Credits

Originally created by [Kevin Yue (yuezk)](https://github.com/yuezk) as [github-account-switcher](https://github.com/yuezk/github-account-switcher).

## License

[MIT](./LICENSE)
