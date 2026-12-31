#!/bin/sh
# Builds the app from this checkout and installs it for this user: npm run install-app
set -eu
cd "$(dirname "$0")/../.."

. app/release/deps.sh
npm ci
new=$(mktemp -d)
trap 'rm -rf "$new"' EXIT
sh app/release/package.sh local local "$new/package.tar.gz"
tar -xzf "$new/package.tar.gz" -C "$new"
sh "$new/install.sh"
