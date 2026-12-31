# Releases

Two channels, built by GitHub Actions.

| Channel | Trigger | Workflow | Result |
| --- | --- | --- | --- |
| canary | every push to `master` (not docs-only) | `canary.yml` | prerelease `canary`, replaced each time |
| stable | tag `v*` | `release.yml` | GitHub release with installers and generated notes |

| System | Files |
| --- | --- |
| Linux x64 | `{{SLUG}}-linux-x64.tar.gz` |
| macOS (Apple Silicon) | `{{SLUG}}-macos.tar.gz`, `{{SLUG}}-macos.dmg` |
| Windows x64 (stable only) | `{{SLUG}}-windows-x64-setup.exe` |

## Install

Unpack the `.tar.gz` in an empty folder and run `sh install.sh`. Nothing needs root. It installs the app and the `{{SLUG}}` command, which from then on [updates it](ui/updates.md).

| Path | Contents |
| --- | --- |
| `~/.local/share/{{SLUG}}/` | The version and, on Linux, the app |
| `~/.local/bin/{{SLUG}}` | The command |
| `/Applications` or `~/Applications` | The app on macOS |

## Make a stable release

```sh
git tag v1.1.0 origin/master && git push origin v1.1.0
```

Or run **Actions > Release > Run workflow** with a tag. The tag becomes the app's version. Without a tag the run only builds and keeps files 7 days. Files are published together after all builds pass.

## CI

- `check.yml`: the [checks](development.md#checks-before-every-pr) on every PR and push to `master`.
- Changes to `release.yml` or `app/release/` run a build-only dry run on the PR.
- Canary uses `concurrency` with `cancel-in-progress`, so only the newest commit builds.

## Limits

Unsigned builds show OS warnings. On macOS the app is signed ad hoc with a rule of its own, `identifier "dev.{{SLUG}}"`, so that granted permissions survive updates: never change it. Private repos have limited Actions minutes, and macOS counts ten times.
