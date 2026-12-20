#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
test -s r3/sound/windows.opus
test -s r3/sound/streets.opus
r3/tools/run.sh node_modules/vite/bin/vite.js build --config r3/vite.config.js
npm run build
cmp public/r3/index.html dist/r3/index.html
