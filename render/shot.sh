#!/usr/bin/env bash
# Local-only screenshot helper: serves the profile folder on 127.0.0.1 for the duration of one shot,
# drives the APPTOIC headless browser wrapper (browse.sh), then stops the server.
#   shot.sh <path-in-folder> <out.png> <width> <height> [dark|light] [rm]     (FULL=1 for a full-page capture)
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BROWSE=/Users/zex/Desktop/Apptoic/.claude/skills/qa-test-plan/scripts/browse.sh
PORT=${PORT:-$((4300 + RANDOM % 600))}  # fresh port per run: back-to-back runs otherwise race the previous server
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT" >/dev/null 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null; "$BROWSE" close >/dev/null 2>&1 || true' EXIT
sleep 0.8
SCHEME="${5:-light}"
"$BROWSE" --color-scheme "$SCHEME" open "http://127.0.0.1:$PORT/$1" >/dev/null
"$BROWSE" set viewport "$3" "$4" >/dev/null
[ "${6:-}" = "rm" ] && "$BROWSE" set media "$SCHEME" reduced-motion >/dev/null
# wait until every <img> has loaded (complete and naturalWidth > 0); log "ok/total"
IMGS=""
for i in $(seq 1 60); do
  R=$("$BROWSE" eval "(()=>{const a=[...document.images];return a.length+':'+a.filter(x=>x.complete&&x.naturalWidth>0).length})()" 2>/dev/null | grep -o '"[0-9]*:[0-9]*"' | tr -d '"' | head -1 || true)
  T=${R%%:*}; K=${R##*:}
  if [ -n "$R" ] && [ "$T" = "$K" ] && { [ "$T" != "0" ] || [ "$i" -ge 8 ]; }; then IMGS="$K/$T"; break; fi
  sleep 0.25
done
echo "$(basename "$2") images ok/total: ${IMGS:-TIMEOUT (last: ${R:-none})}" >> "${SHOT_LOG:-/dev/null}"
[ -n "$IMGS" ] || { echo "shot: images did not finish loading" >&2; exit 3; }
sleep 0.3
"$BROWSE" screenshot ${FULL:+--full} "$2" >/dev/null
