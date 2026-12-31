#!/bin/sh
# Installs this downloaded {{NAME}} for this user (Linux and macOS): the app, the `{{SLUG}}` command and,
# on Linux, the menu entry. Nothing needs root.
set -eu
cd "$(dirname "$0")"
name="{{NAME}}"
slug="{{SLUG}}"
share="$HOME/.local/share/$slug"
bin="$HOME/.local/bin"
mkdir -p "$share" "$bin"

# In one step, because the old one may be running.
put() {
  cp "$1" "$2.new"
  chmod "$3" "$2.new"
  mv "$2.new" "$2"
}

if [ "$(uname -s)" = Darwin ]; then
  # The app that is updating, else the one in /Applications (from a .dmg), else yours.
  app=${{{ENV}}_APP:-/Applications/$name.app}
  [ -n "${{{ENV}}_APP:-}" ] || [ -d "$app" ] || app="$HOME/Applications/$name.app"
  mkdir -p "$(dirname "$app")"
  rm -rf "$app.new"
  cp -R "$name.app" "$app.new"
  # Not notarized by Apple: without this macOS refuses to open a downloaded app.
  xattr -dr com.apple.quarantine "$app.new" 2>/dev/null || true
  # macOS keeps permissions for the apps that fit this rule. One of our own fits every version. Never change it.
  codesign --force --sign - -r="designated => identifier \"dev.$slug\"" "$app.new"
  rm -rf "$app"
  mv "$app.new" "$app"
else
  menu="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
  mkdir -p "$menu"
  # Unpacked rather than mounted: a mounted AppImage goes away as the window closes, while WebKit's
  # processes still run from it, and the desktop then reports a crash.
  # Each install has its own folder. The one before stays, for a window that is still open.
  new="app.$(date +%s).$$"
  rm -rf "$share/unpack"
  mkdir "$share/unpack"
  package=$PWD
  chmod 755 app.AppImage
  (cd "$share/unpack" && "$package/app.AppImage" --appimage-extract >/dev/null)
  mv "$share/unpack/squashfs-root" "$share/$new"
  rmdir "$share/unpack"
  before=$(readlink "$share/current" || true)
  ln -sfn "$new" "$share/current"
  for old in "$share"/app.*; do
    case "${old##*/}" in "$new" | "$before") ;; *) rm -rf "$old" ;; esac
  done
  put icon.png "$share/icon.png" 644
  cat >"$menu/$slug.desktop" <<ENTRY
[Desktop Entry]
Type=Application
Name=$name
Exec="$bin/$slug"
Icon=$share/icon.png
Terminal=false
Categories=Utility;
StartupWMClass=$slug
ENTRY
  update-desktop-database "$menu" 2>/dev/null || true
fi
put launcher "$bin/$slug" 755
put repository "$share/repository" 644
# Last: it says that all the rest is there.
put version "$share/version" 644
echo "Installed $name $(cat version). Open it from your applications, or run: $bin/$slug"
