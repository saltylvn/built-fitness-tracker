#!/bin/sh
# Rebuilds the PNG app icons from scripts/icon-square.svg (macOS sips). Run: npm run icons
# app/icon.svg (rounded) is the browser-tab icon; the PNGs are square because phones round them.
set -e
cd "$(dirname "$0")/.."
mkdir -p public
sips -s format png -z 180 180 scripts/icon-square.svg --out app/apple-icon.png >/dev/null
sips -s format png -z 192 192 scripts/icon-square.svg --out public/icon-192.png >/dev/null
sips -s format png -z 512 512 scripts/icon-square.svg --out public/icon-512.png >/dev/null
echo "icons written"
