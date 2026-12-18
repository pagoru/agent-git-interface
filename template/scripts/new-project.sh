#!/bin/sh
# Usage: new-project.sh <dir> "<Name>"
set -eu
[ $# -eq 2 ] || { echo 'usage: new-project.sh <dir> "<Name>"' >&2; exit 1; }
dir=$1; name=$2
slug=$(printf '%s' "$name" | tr '[:upper:] ' '[:lower:]-' | tr -cd 'a-z0-9-')
src=$(cd "$(dirname "$0")/.." && pwd)
[ ! -e "$dir" ] || [ -z "$(ls -A "$dir")" ] || { echo "$dir is not empty" >&2; exit 1; }
mkdir -p "$dir"
cp -R "$src/." "$dir/"
rm -f "$dir/scripts/new-project.sh"
find "$dir" -type f \( -name '*.md' -o -name '*.yml' -o -name '*.sh' \) | while read -r f; do
  sed -e "s/{{NAME}}/$name/g" -e "s/{{SLUG}}/$slug/g" "$f" > "$f.tmp" && mv "$f.tmp" "$f"
done
cd "$dir" && git init -q -b master && echo "Created $dir. Next: see GUIDE.md step 3."
