# Workflows

Written for the Rust + Tauri + React app in `app/`. Adapt the build steps for another stack, keep the structure. All of them start with `../actions/setup`.

- `check.yml`: typecheck, lint, tests and the window test on PRs and `master`.
- `canary.yml`: every non-docs push to `master` builds and replaces the `canary` prerelease.
- `release.yml`: `v*` tag (or manual run with a tag) builds all platforms, then publishes one release.

`app/release/package.sh` does the building and packing, so a build on someone's computer is the same.
