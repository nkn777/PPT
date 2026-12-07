#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_FILE="$DIR/app/index.html"

if [ ! -f "$APP_FILE" ]; then
  echo "ERROR: Could not find $APP_FILE" >&2
  command -v zenity >/dev/null 2>&1 && zenity --error --text="Could not find app/index.html. Extract the full ZIP first." || true
  exit 1
fi

APP_URL="file://${APP_FILE// /%20}"

for browser in google-chrome google-chrome-stable chromium chromium-browser microsoft-edge microsoft-edge-stable brave-browser; do
  if command -v "$browser" >/dev/null 2>&1; then
    nohup "$browser" --app="$APP_URL" --window-size=1480,920 >/dev/null 2>&1 &
    exit 0
  fi
done

if command -v xdg-open >/dev/null 2>&1; then
  nohup xdg-open "$APP_FILE" >/dev/null 2>&1 &
  exit 0
fi

echo "No graphical browser found automatically. Open this file in any browser:"
echo "  $APP_FILE"
