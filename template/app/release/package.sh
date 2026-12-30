#!/bin/sh
# Builds the app and packs it with its installer: package.sh <profile> <version> <file.tar.gz>
# An AppImage on Linux; on macOS the .app, and a .dmg beside the file.
# The version is a tag, a commit or "local". Only a tag becomes the app's own version.
set -eu
cd "$(dirname "$0")/../.."
profile=$1
version=$2
out=$3
name="{{NAME}}"
slug="{{SLUG}}"

# A build on someone's computer gets what it lacks.
[ -n "${CI:-}" ] || . app/release/deps.sh

# Where updates come from: owner/repository, or nothing when there is no GitHub remote.
repository=${GITHUB_REPOSITORY:-$(git config remote.origin.url 2>/dev/null | sed -n 's|^.*github\.com[:/]\(.*\)$|\1|p' | sed 's|\.git$||')}

config='{}'
case "$version" in v*) config="{ \"version\": \"${version#v}\" }" ;; esac
if [ "$(uname -s)" = Darwin ]; then
  bundle=app
else
  bundle=appimage
  # Its strip does not know the libraries of newer systems.
  export NO_STRIP=true APPIMAGE_EXTRACT_AND_RUN=1
fi
built="app/core/target/$profile/bundle"
rm -rf "$built"
if [ "$profile" = release ]; then
  npx tauri build --bundles "$bundle" --config "$config"
else
  npx tauri build --bundles "$bundle" --config "$config" -- --profile "$profile"
fi

package=$(mktemp -d)
trap 'rm -rf "$package"' EXIT
mkdir -p "$(dirname "$out")"
cp app/release/install.sh "$package/"
cp app/release/launcher.sh "$package/launcher"
cp "app/core/icons/128x128@2x.png" "$package/icon.png"
echo "$version" >"$package/version"
echo "$repository" >"$package/repository"
if [ "$bundle" = app ]; then
  app="$package/$name.app"
  cp -R "$built/macos/$name.app" "$app"
  # What the app reads to update itself, also when it came from the .dmg.
  inside="$app/Contents/Resources/package"
  mkdir -p "$inside"
  cp "$package/launcher" "$package/version" "$package/repository" "$inside/"
  chmod 755 "$inside/launcher"
  # Signed ad hoc, with the same rule as in install.sh.
  codesign --force --sign - -r="designated => identifier \"dev.$slug\"" "$app"
  image=$(mktemp -d)
  cp -R "$app" "$image/"
  ln -s /Applications "$image/Applications"
  hdiutil create -quiet -ov -volname "$name" -srcfolder "$image" -format UDZO "$(dirname "$out")/$slug-macos.dmg"
  rm -rf "$image"
else
  cp "$built/appimage"/*.AppImage "$package/app.AppImage"
fi
tar -czf "$out" -C "$package" .
echo "Packed $out"
