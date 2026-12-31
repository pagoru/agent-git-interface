# Start a new project

1. Run `template/scripts/new-project.sh <dir> "<Name>"`. It copies `template/` into `<dir>`, replaces `{{NAME}}`, `{{SLUG}}` and `{{ENV}}`, and runs `git init`.
2. Edit `docs/info.md` (what the project is) and `docs/vision/` if you want one. Humans own these.
3. Add a `LICENSE` with the license you want: the template asks for none. Create the GitHub repo and push `master`.
4. Run `sh scripts/init-issues.sh` in the checkout. It creates the orphan `issues` branch from `issues-branch/` and pushes it. Then delete `issues-branch/` and `scripts/init-issues.sh` from `master`.
5. For an app with an interface, give it its color ([tokens.md](template/docs/ui/tokens.md)) and its logo ([logo.md](template/docs/ui/logo.md)). Without one, delete `docs/ui/` and its row in `docs/README.md`.
6. The template starts with a working Rust + Tauri + React app: see [STACK.md](STACK.md). For another stack, delete `app/`, `assets/`, `package.json`, `package-lock.json`, `tsconfig.json` and `rust-toolchain.toml`, and adapt `development.md`, `releases.md` and the workflows.
7. File the first issues on the `issues` branch, then let agents work them.

## Day to day

- A person describes an idea in chat. The agent files or finds an issue first, then works it.
- Agents open a PR per issue, run the checks, update docs in the same PR, and close the issue after merge.
- Releases: merge to `master` builds a canary. A `v*` tag builds a stable release.

## Customize

- Issue `area` values and `type` values: edit `issues-branch/README.md` and `TEMPLATE.md`.
- Branch types (`feat`, `fix`, `docs`, `chore`): edit `docs/agents.md`.
- Docs size limit (4 KB): edit `docs/docs-guidelines.md`.
