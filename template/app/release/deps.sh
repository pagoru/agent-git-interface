# Installs what building {{NAME}} needs and this computer lacks. package.sh and the launcher read it
# with `.`, from the repository's folder, so that the PATH set here stays. CI installs its own.

# The system's packages: the only part that needs a password.
as_root() {
  if [ "$(id -u)" = 0 ]; then
    "$@"
  elif [ -t 0 ]; then
    sudo "$@"
  elif command -v pkexec >/dev/null 2>&1; then
    # A window that asks for the password.
    pkexec "$@"
  else
    echo "Run this once, then build again: sudo $*"
    return 1
  fi
}

system_packages() {
  missing=
  if [ "$(uname -s)" = Darwin ]; then
    xcode-select -p >/dev/null 2>&1 || { echo "Building needs Apple's tools. Run: xcode-select --install"; return 1; }
  elif command -v apt-get >/dev/null 2>&1; then
    for p in git curl $(sed 's/#.*//' app/apt.txt); do
      dpkg-query -W -f='${Status}' "$p" 2>/dev/null | grep -q 'ok installed' || missing="$missing $p"
    done
    [ -z "$missing" ] || as_root sh -c "apt-get update; apt-get install -y $missing"
  elif command -v dnf >/dev/null 2>&1; then
    for p in git curl file gcc-c++ pkgconf-pkg-config webkit2gtk4.1-devel librsvg2-devel patchelf; do
      rpm -q "$p" >/dev/null 2>&1 || missing="$missing $p"
    done
    [ -z "$missing" ] || as_root dnf install -y $missing
  elif command -v pacman >/dev/null 2>&1; then
    for p in git curl file base-devel webkit2gtk-4.1 librsvg patchelf; do
      pacman -Qq "$p" >/dev/null 2>&1 || missing="$missing $p"
    done
    [ -z "$missing" ] || as_root pacman -S --needed --noconfirm $missing
  else
    echo "Unknown system: install what docs/development.md lists."
  fi
}

# rustup, in your home folder. It gets the version in rust-toolchain.toml by itself.
rust() {
  PATH="$HOME/.cargo/bin:$PATH"
  command -v rustup >/dev/null 2>&1 && return 0
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) target=x86_64-unknown-linux-gnu ;;
    Darwin-arm64) target=aarch64-apple-darwin ;;
    *) echo "Install Rust from https://rustup.rs"; return 1 ;;
  esac
  download=$(mktemp -d)
  curl -fsSL -o "$download/rustup-init" "https://static.rust-lang.org/rustup/dist/$target/rustup-init"
  chmod +x "$download/rustup-init"
  "$download/rustup-init" -y --no-modify-path --default-toolchain none
  rm -rf "$download"
}

# Node 22 or newer. Distributions' own is often older, so it comes from nodejs.org, only for these builds.
node_js() {
  own="$HOME/.cache/{{SLUG}}/node"
  [ ! -x "$own/bin/node" ] || PATH="$own/bin:$PATH"
  major=$(node -v 2>/dev/null | sed 's/^v\([0-9]*\).*/\1/')
  [ "${major:-0}" -lt 22 ] || return 0
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) system=linux-x64 ;;
    Darwin-arm64) system=darwin-arm64 ;;
    *) echo "Install Node 22 or newer."; return 1 ;;
  esac
  base=https://nodejs.org/dist/latest-v22.x
  download=$(mktemp -d)
  curl -fsSL -o "$download/sums" "$base/SHASUMS256.txt"
  archive=$(grep -o "node-v[0-9.]*-$system.tar.gz\$" "$download/sums")
  curl -fsSL -o "$download/$archive" "$base/$archive"
  (cd "$download" && grep " $archive\$" sums | if command -v sha256sum >/dev/null 2>&1; then sha256sum -c -; else shasum -a 256 -c -; fi)
  rm -rf "$own"
  mkdir -p "$own"
  tar -xzf "$download/$archive" -C "$own" --strip-components=1
  rm -rf "$download"
  PATH="$own/bin:$PATH"
}

system_packages
rust
node_js
export PATH
