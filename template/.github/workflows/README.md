# Workflows

Written for Rust + Tauri + React (see the root `STACK.md`). Adapt the build steps for another stack, keep the structure.

- `check.yml`: typecheck and build on PRs and `master`.
- `canary.yml`: every non-docs push to `master` builds and replaces the `canary` prerelease.
- `release.yml`: `v*` tag (or manual run with a tag) builds all platforms, then publishes one release.

`{{NAME}}` and `{{SLUG}}` are replaced by `scripts/new-project.sh`. `app/release/` and `app/{{SLUG}}.sh` (install scripts) are yours to write.
