#!/bin/sh
# {{SLUG}}                    opens {{NAME}}, and gets a newer version in the background for next time
# {{SLUG}} --no-update        opens it without looking for one
# {{SLUG}} --update           gets a newer version now. On canary it builds the last commit here if GitHub
#                             has no build of it yet
# {{SLUG}} --install <commit> builds that commit here and installs it
# {{SLUG}} --auto-update      gets a newer version unless automatic updates are off (the macOS app runs
#                             this as it opens)
# Settings have the rest: "update.channel" is "stable" (the default) or "canary", and
# "update.auto": false stops the background update.
name="{{NAME}}"
slug="{{SLUG}}"
share="$HOME/.local/share/$slug"
state="$HOME/.cache/$slug"
config="${{{ENV}}_SETTINGS:-${XDG_CONFIG_HOME:-$HOME/.config}/$slug}"
if [ "$(uname -s)" = Darwin ]; then
  package=$slug-macos.tar.gz
  # The Dock starts programs with a short PATH, without Homebrew's `gh`.
  PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
else
  package=$slug-linux-x64.tar.gz
fi

# The value of a setting: a word or true and false, so no JSON reader is needed. This computer's own wins.
setting() {
  for file in settings.local.json settings.json; do
    value=$(sed -n "s/.*\"$1\" *: *\"\{0,1\}\([a-z]*\).*/\1/p" "$config/$file" 2>/dev/null)
    [ -z "$value" ] || break
  done
  echo "$value"
}

# GitHub's own credentials for git, so that a private repository needs nothing but `gh auth login`.
repo_git() {
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"
}

# The last commit of master, unless only docs changed since GitHub's build "$1": those are not built.
tip() {
  last=$(gh api "repos/$repo/commits/master" -q .sha) || return 1
  if [ -n "$1" ] && [ "$1" != "$last" ] &&
    files=$(gh api "repos/$repo/compare/$1...$last" -q '.files[].filename') && [ -n "$files" ] &&
    ! printf '%s\n' "$files" | grep -qvE '^docs/|\.md$'; then
    last=$1
  fi
  echo "$last"
}

# Builds the commit "$1" in a clone of its own. No checkout of yours is touched.
build() {
  # The applications menu starts this with a short PATH. rustup's cargo goes first: a distribution's own is
  # often too old, and it ignores rust-toolchain.toml.
  PATH="$HOME/.cargo/bin:$PATH:$HOME/.local/bin:$HOME/.volta/bin"
  if ! command -v npm >/dev/null 2>&1 && [ -s "$HOME/.nvm/nvm.sh" ]; then
    . "$HOME/.nvm/nvm.sh"
  fi
  command -v git >/dev/null 2>&1 || { echo "Building here needs git. Install it first."; return 1; }
  source="$state/source"
  log="$state/build.log"
  # On its own line, not in an `if`, where `set -e` would do nothing.
  (
    set -e
    [ -d "$source/.git" ] || repo_git clone -q "https://github.com/$repo" "$source"
    cd "$source"
    repo_git fetch -q --prune --tags origin '+refs/heads/*:refs/remotes/origin/*'
    commit=$(git rev-parse -q --verify "$1^{commit}") || { echo "There is no commit $1 in $repo."; exit 1; }
    # GitHub also gives out the commits of forks, which are not the repository's own.
    if [ -z "$(git branch -r --contains "$commit")$(git tag --contains "$commit")" ]; then
      echo "The commit $1 is on no branch or release of $repo."
      exit 1
    fi
    echo "Building $commit"
    git checkout -qf --detach "$commit"
    . app/release/deps.sh
    npm ci
    GITHUB_REPOSITORY="$repo" sh app/release/package.sh local "$commit" "$new/$package"
  ) >"$log" 2>&1
  failed=$?
  [ $failed = 0 ] || { tail -n 5 "$log"; echo "The log is $log"; }
  return $failed
}

# Gets the package with "$@", which leaves it in $new, and installs it.
install_from() {
  new=$(mktemp -d) || return 1
  "$@" && tar -xzf "$new/$package" -C "$new" && sh "$new/install.sh"
  failed=$?
  rm -rf "$new"
  return $failed
}

download() {
  gh release download "$1" -R "$repo" -p "$package" -D "$new"
}

# What both ways need.
ready() {
  command -v gh >/dev/null 2>&1 || { echo "Updates need the GitHub command, gh. Install it, then run: gh auth login"; return 1; }
  repo=$(cat "$share/repository" 2>/dev/null)
  [ -n "$repo" ] || { echo "This copy does not know its GitHub repository."; return 1; }
}

update() {
  have=$(cat "$share/version")
  # Built from a checkout: updating would replace someone's own work.
  [ "$have" != local ] || { echo "This copy was built here. Build it again to update it."; return 0; }
  ready || return 1
  if [ "${{{ENV}}_CHANNEL:-$(setting update.channel)}" != canary ]; then
    latest=$(gh release view -R "$repo" --json tagName -q .tagName) && [ -n "$latest" ] || return 1
    [ "$have" != "$latest" ] || { echo "$name $have is the newest."; return 0; }
    install_from download "$latest"
    return
  fi
  built=$(gh release view canary -R "$repo" --json targetCommitish -q .targetCommitish 2>/dev/null) || built=
  latest=$(tip "$built") || return 1
  [ "$have" != "$latest" ] || { echo "$name $have is the newest."; return 0; }
  if [ "$latest" = "$built" ]; then
    install_from download canary
  elif [ "${{{ENV}}_BUILD:-}" != 0 ]; then
    install_from build "$latest"
  elif [ -n "$built" ] && [ "$have" != "$built" ]; then
    # In the background nothing is built: GitHub's build will do, unless it is older than this one.
    [ "$(gh api "repos/$repo/compare/$have...$built" -q .status 2>/dev/null)" = behind ] || install_from download canary
  fi
}

# One update at a time. macOS has no flock, so there it is a folder.
lock() {
  if command -v flock >/dev/null 2>&1; then
    exec 9>"$state/updating"
    flock -n 9
    return
  fi
  # A lock this old was left by an update that was killed.
  find "$state/updating.lock" -maxdepth 0 -mmin +60 -exec rmdir {} \; 2>/dev/null
  mkdir "$state/updating.lock" 2>/dev/null || return 1
  trap 'rmdir "$state/updating.lock"' EXIT
  trap 'exit 130' INT TERM
}

mkdir -p "$state"
case "${1:-}" in
  --update)
    lock || { echo "Another update is running."; exit 1; }
    update
    exit
    ;;
  --install)
    printf '%s\n' "${2:-}" | grep -qE '^[0-9a-fA-F]{7,40}$' || { echo "Usage: $slug --install <commit>"; exit 1; }
    ready || exit 1
    lock || { echo "Another update is running."; exit 1; }
    install_from build "$2"
    exit
    ;;
  --auto-update)
    [ "$(setting update.auto)" = false ] || {{ENV}}_BUILD=0 "$0" --update >"$state/update.log" 2>&1
    exit
    ;;
esac
if [ "$(uname -s)" = Darwin ]; then
  # The app looks for updates itself as it opens.
  app=${{{ENV}}_APP:-/Applications/$name.app}
  [ -n "${{{ENV}}_APP:-}" ] || [ -d "$app" ] || app="$HOME/Applications/$name.app"
  exec open -n "$app"
fi
# A process of its own, so that it goes on when the window closes.
[ "${1:-}" = --no-update ] || "$0" --auto-update </dev/null >/dev/null 2>&1 &
# The AppImage, unpacked by install.sh.
APPDIR=$(readlink -f "$share/current")
export APPDIR
exec "$APPDIR/AppRun"
