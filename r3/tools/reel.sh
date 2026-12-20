#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
r3/tools/run.sh r3/tools/record.mjs
