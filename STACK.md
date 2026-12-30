# Stack: Rust (Tauri) + React

Used by Brisa. Optional: the agent workflow works with any stack.

## Layout

| Path | Contents |
| --- | --- |
| `app/core/` | Rust: Tauri commands, files, git, terminals, settings. `Cargo.toml`, `tauri.conf.json` |
| `app/client/` | React + TypeScript UI, built with Vite. CSS tokens in one file (`tokens.css`), see [the interface docs](template/docs/ui/README.md) |
| `app/release/` | Install scripts packed into releases |
| `docs/` | All docs |
| `scripts/` | Repo scripts |

## Tooling

- Deno 2 runs tasks (`deno task build`, `deno task test`); `package.json` lists npm dependencies. The `check` workflow uses Node and `npm ci` for a plain typecheck and build.
- Rust stable, Tauri 2. Run: `deno install && deno task tauri dev`.
- Keep the UI in `app/client` thin; put anything heavy in `app/core` (Rust) for speed.

## Project config

A committed `project.json` at the root can pin the toolchain, so terminals and tasks use the same versions for every contributor:

```json
{ "toolchain": { "deno": "2.9.6", "typescript": "5.9.3" } }
```

## Versions

Keep the version equal in `package.json`, `app/core/Cargo.toml`, `Cargo.lock` and `app/core/tauri.conf.json`. See [template/docs/releases.md](template/docs/releases.md).
