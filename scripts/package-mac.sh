#!/bin/sh
# Builds the macOS apps on Linux or macOS, ad-hoc signs them with rcodesign (https://github.com/indygreg/apple-platform-rs)
# and zips them. Apple Silicon refuses unsigned programs. This is not notarisation: macOS still asks on first launch.
set -eu
cd "$(dirname "$0")/.."
: "${RCODESIGN:=rcodesign}"
command -v "$RCODESIGN" >/dev/null || { echo "rcodesign not found; set RCODESIGN to its path" >&2; exit 1; }
npm run dist:mac
version=$(node -p "require('./package.json').version")
for pair in mac:x64 mac-arm64:arm64; do
  dir=release/${pair%:*}
  "$RCODESIGN" sign "$dir/MIN-HAPI OS.app"
  rm -f "release/min-hapi-os-$version-macos-${pair#*:}.zip"
  (cd "$dir" && zip -qry "../min-hapi-os-$version-macos-${pair#*:}.zip" "MIN-HAPI OS.app")
done
