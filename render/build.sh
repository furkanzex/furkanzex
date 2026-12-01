#!/usr/bin/env bash
# Rebuild every generated asset: pixel banner, shiny slogan, side placeholder GIF, icon rows. Node only, no network, no dependencies.
# Output goes to a temp folder first and is copied over assets/ at the end, so a live preview never sees half-written files.
# side.gif is written only if it does not exist yet: once Furkan drops in his own GIF, a rebuild never overwrites it.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
ASSET_OUT="$TMP" node banner.mjs && ASSET_OUT="$TMP" node stack.mjs && ASSET_OUT="$TMP" node side.mjs && ASSET_OUT="$TMP" node slogan.mjs
for f in "$TMP"/*.svg "$TMP"/tools/*.svg "$TMP"/connect/*.svg; do xmllint --noout "$f"; done
mkdir -p ../assets/tools ../assets/connect
cp "$TMP"/banner.svg "$TMP"/slogan*.svg ../assets/
cp "$TMP"/tools/*.svg ../assets/tools/
cp "$TMP"/connect/*.svg ../assets/connect/
[ -f ../assets/side.gif ] || cp "$TMP"/side.gif ../assets/side.gif
echo "build ok"
