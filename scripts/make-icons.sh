#!/usr/bin/env sh
# Re-render the PWA icons from public/*.svg with headless Chrome. Run from the repo root in Git Bash.
# Chrome won't make a window narrower than ~500 px, so every icon is shot in a 512×512 window and
# scaled down with --force-device-scale-factor (output px = 512 × factor).
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
ROOT="$(pwd -W 2>/dev/null || pwd)"
PROF="$ROOT/node_modules/.cache/icon-chrome"
shot() { "$CHROME" --headless --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$PROF" \
  --force-device-scale-factor="$3" --screenshot="$ROOT/public/$2" --window-size=512,512 "file:///$ROOT/public/$1"; }
shot icon.svg icon-192.png 0.375
shot icon.svg icon-512.png 1
shot maskable.svg maskable-512.png 1
shot icon.svg apple-touch-icon.png 0.3515625
