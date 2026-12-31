# Stack: Rust (Tauri) + React

The template starts with a small app on this stack, with the look of Brisa and Tierra. Optional: the agent workflow works with any stack.

## What already works

- A frameless window with round corners, and on Linux the 1 px border in the color of the glow.
- Settings: themes, accent, corners, glow and glass, applied at once and saved to a file.
- Updates from Settings: download a build, or build the newest commit or any other on your computer.
- Installers for Linux and macOS, a Windows build, and CI for all of it.

## Layout

| Path | Contents |
| --- | --- |
| `app/client/` | React + TypeScript UI, built with Vite. CSS tokens in one file (`tokens.css`), see [the interface docs](template/docs/ui/README.md) |
| `app/core/` | Rust: the window, settings and updates. `Cargo.toml`, `tauri.conf.json` |
| `app/release/` | Packs, installs and updates the app |
| `app/e2e/` | A test that uses the real window |
| `docs/` | All docs |
| `scripts/` | Repo scripts |

## Tooling

- Node 22 and npm. Commands are in [development.md](template/docs/development.md).
- Rust, with its version in `rust-toolchain.toml`. Tauri 2.
- Keep the UI in `app/client` thin; put anything heavy in `app/core` (Rust) for speed.

## Project config

A committed `project.json` at the root can pin the toolchain, so terminals and tasks use the same versions for every contributor:

```json
{ "toolchain": { "node": "22.24.0", "typescript": "5.9.3" } }
```

## Versions

The `v*` tag is the version of a release, so nothing in the files has to change. See [template/docs/releases.md](template/docs/releases.md).
