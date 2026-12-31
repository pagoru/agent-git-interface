# Development

Needs Node 22, Rust from [rustup](https://rustup.rs) (it gets the version in `rust-toolchain.toml`) and git.

| System | Also |
| --- | --- |
| Debian, Ubuntu | `sudo apt install $(sed 's/#.*//' app/apt.txt)` |
| macOS | `xcode-select --install` |
| Windows (untested) | The C++ build tools and WebView2 |

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Gets the client's packages |
| `npm run app` | Runs the app and reloads it on changes |
| `npm run install-app` | Builds and installs it for this user (Linux, macOS) |
| `npm test` | Tests the core, without a window |
| `npm run test:window` | Uses the built app like a person would (Linux) |
| `npm run icons` | Makes the app icons from `assets/logo/icon.svg` |

Set `{{ENV}}_SETTINGS` to another folder while developing, to keep your own [settings](ui/settings.md) apart.

## Checks (before every PR)

CI (`.github/workflows/check.yml`) runs the same ones:

- `find docs -name '*.md' -size +4k` prints nothing.
- `npm run build`
- `cargo fmt --check` and `cargo clippy --all-targets -- -D warnings`, in `app/core/`.
- `npm test`
- `npx tauri build --debug --no-bundle`, then `npm run test:window`. It needs `xvfb`, `dbus-x11` and `webkit2gtk-driver`. To keep pictures: `node app/e2e/run.mjs app/core/target/debug/{{SLUG}} <folder>`.

## Code layout

| Path | Contents |
| --- | --- |
| `app/client/` | React: the [interface](ui/README.md) |
| `app/client/settings/` | [Settings](ui/settings.md), its options in `schema.ts` |
| `app/core/` | Rust: the window, settings and [updates](ui/updates.md). Heavy work goes here |
| `app/release/` | Packs, installs and updates the app |
| `app/e2e/` | The window test |
| `assets/logo/` | The [logo](ui/logo.md) |
| `docs/` | Docs |
| `scripts/` | Repo scripts |

Keep this table current as the code grows. Link each row to the doc that explains it.
