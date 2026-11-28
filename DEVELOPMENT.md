# Development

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
