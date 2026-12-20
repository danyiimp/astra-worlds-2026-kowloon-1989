#!/bin/sh
set -eu
mkdir -p .cache/r2/titles
cd film
browser="${CHROMIUM:-/Applications/Chromium.app/Contents/MacOS/Chromium}"
workers=6
target=../.cache/r2/titles
if [ "$#" -gt 0 ]; then
  workers=1
  target="$(mktemp -d ../.cache/r2/title-repair.XXXXXX)"
  set -- "--frames=$1"
fi
set -- local.cjs render src/index.ts Kowloon "$target" --sequence --image-format=png --concurrency="$workers" --browser-executable="$browser" "$@"
if [ -x "$HOME/services/agent-apps/agent-app" ]; then
  "$HOME/services/agent-apps/agent-app" run "Kowloon Film" -- "$@"
else
  node "$@"
fi
if [ "$workers" = 1 ]; then
  for image in "$target"/element-*.png; do
    mv "$image" ../.cache/r2/titles/
  done
  rmdir "$target"
fi
