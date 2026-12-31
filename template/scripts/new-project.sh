#!/bin/sh
# Usage: new-project.sh <dir> "<Name>"
set -eu
[ $# -eq 2 ] || { echo 'usage: new-project.sh <dir> "<Name>"' >&2; exit 1; }
dir=$1; name=$2
# The name goes into scripts, JSON and code as it is.
case "$name" in *[\"\'\`\\\$\&\|\<\>\{\}/:]*) echo "The name cannot have quotes, slashes or any of \$ & | < > { } : \`" >&2; exit 1 ;; esac
slug=$(printf '%s' "$name" | tr '[:upper:] ' '[:lower:]-' | tr -cd 'a-z0-9-')
case "$slug" in [a-z]*) ;; *) echo "The name must start with a letter from A to Z" >&2; exit 1 ;; esac
env=$(printf '%s' "$slug" | tr 'a-z-' 'A-Z_')
src=$(cd "$(dirname "$0")/.." && pwd)
[ ! -e "$dir" ] || [ -z "$(ls -A "$dir")" ] || { echo "$dir is not empty" >&2; exit 1; }
mkdir -p "$dir"
cp -R "$src/." "$dir/"
rm -f "$dir/scripts/new-project.sh"
# Every text file. `cat` keeps the mode of the file.
grep -rlIE '\{\{(NAME|SLUG|ENV)\}\}' "$dir" | while read -r f; do
  sed -e "s|{{NAME}}|$name|g" -e "s|{{SLUG}}|$slug|g" -e "s|{{ENV}}|$env|g" "$f" > "$f.tmp"
  cat "$f.tmp" > "$f"
  rm "$f.tmp"
done
find "$dir" -name '*{{SLUG}}*' | while read -r f; do
  mv "$f" "$(printf '%s' "$f" | sed "s|{{SLUG}}|$slug|")"
done
cd "$dir" && git init -q -b master && echo "Created $dir. Next: see GUIDE.md step 2."
