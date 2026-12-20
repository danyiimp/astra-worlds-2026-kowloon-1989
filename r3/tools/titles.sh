#!/bin/sh
set -eu
mkdir -p .cache/r3/titles
cd film
browser="${CHROMIUM:-/Applications/Chromium.app/Contents/MacOS/Chromium}"
workers=5
target=../.cache/r3/titles
if [ "$#" -gt 0 ]; then
  workers=1
  target="$(mktemp -d ../.cache/r3/check-XXXXXX)"
  set -- "--frames=$1"
fi
../r3/tools/run.sh local.cjs render r3/index.tsx Windows "$target" --sequence --image-format=png --concurrency="$workers" --browser-executable="$browser" "$@"
if [ "$workers" = 1 ]; then
  for image in "$target"/element-*.png; do
    mv "$image" ../.cache/r3/titles/
  done
  rmdir "$target"
fi
