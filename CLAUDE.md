# CLAUDE.md

Browser extension (Chrome MV3 + Firefox) that saves GitHub session cookies per account and swaps them to switch accounts, either manually or by URL rules. Everything stays in the browser's local extension storage.

## Commands

- `pnpm dev`: dev build with live reload (Chrome only), output in `dist/`
- `pnpm build`: production build for Chrome (`dist/`) and Firefox (`dist_firefox/`), plus zips in `release/`
- `pnpm fmt`: Prettier
- `pnpm test`: Vitest unit tests
- `pnpm exec eslint .` and `pnpm exec tsc --noEmit`: lint and type check (no npm scripts for these)

CI (`.github/workflows/ci.yml`) runs type check, lint, tests and build on pushes to `main` and on PRs.

Releases use release-please (`.github/workflows/release.yml`). Pushes to `main` keep a release PR open that bumps `package.json` and `CHANGELOG.md` from conventional commits (`feat` minor, `fix` patch, `!` major). Merging it tags the release, and the workflow attaches `chrome.zip` and `firefox.zip`. Don't bump the version by hand.

## Testing

Only pure logic is tested: rule matching, request rules, account tagging, cookie snapshots, popup validation. Keep it in modules that don't import `webextension-polyfill` (`src/background/requestRules.ts`, `src/content/accountTag.ts`, `src/services/cookieSnapshot.ts`, `src/popup/validation.ts`), with a `*.test.ts` next to each, so tests need no mocks. Don't test UI, storage wrappers or code that only calls `browser.*`. Verify anything else by loading the unpacked build in a browser.

## Layout

- `manifest.ts`: Chrome manifest via `@crxjs/vite-plugin`. `scripts/build.ts` derives the Firefox manifest (background page instead of service worker) and zips both builds.
- `src/background/index.ts`: service worker. Captures cookies when `dotcom_user` changes, handles popup/content messages, and applies auto-switch rules. It uses `declarativeNetRequest` dynamic rules to rewrite the `Cookie` header, and falls back to blocking `webRequest` where `declarativeNetRequest` is missing (Firefox).
- `src/content/`: runs on github.com. `index.ts` adds the account list to GitHub's avatar menu. `injected.ts` runs in the page and patches `fetch`/`Request` to append `__account__=<login>` to same-origin URLs, so rule matching follows the page's account on XHR as well.
- `src/services/`: `account` (saved accounts and switching), `cookie`, `rule` (auto-switch rules), `storage`, `badge`.
- `src/popup/`: React 19 + Tailwind v4 popup.

## Conventions

- Prettier settings live in `package.json`: no semicolons, single quotes, trailing commas, 100-column lines.
- Popup colors: background `#0e1119` (dark mode), accent green `#268535`. Use Tailwind arbitrary values (`bg-[#268535]`).
- Only `github.com` itself is handled. Subdomains such as `gist.github.com` keep their own sessions and are excluded on purpose.

## Session expiration

Saved accounts expire when GitHub's session cookie does, and the user signs in again. This will not change. Don't add auto-refresh or keep-alive features, and don't store credentials to sign in automatically.

Be extremely concise. Sacrifice grammar for the sake of concision.
