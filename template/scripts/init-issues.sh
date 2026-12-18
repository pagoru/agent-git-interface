#!/bin/sh
# Creates the orphan `issues` branch from issues-branch/ and pushes it. Run once, on a clean checkout with an origin.
set -eu
git diff --quiet && git diff --cached --quiet || { echo "commit or stash first" >&2; exit 1; }
start=$(git rev-parse --abbrev-ref HEAD)
tmp=$(mktemp -d)
cp -R issues-branch/. "$tmp/"
git checkout --orphan issues
git rm -rf . -q
cp -R "$tmp/." .
git add -A
git commit -q -m "Initialize issues branch"
git push -u origin issues
git checkout -q "$start"
echo "Done. Now remove issues-branch/ and scripts/init-issues.sh from master."
