#!/bin/bash
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
APP_FILE="$DIR/app/index.html"

if [ ! -f "$APP_FILE" ]; then
  osascript -e 'display alert "ProposalForge AI" message "Could not find app/index.html. Please extract the entire ZIP archive before launching."'
  exit 1
fi

# URL-encode spaces for --app flag compatibility
APP_URL="file://${APP_FILE// /%20}"

if [ -d "/Applications/Google Chrome.app" ]; then
  open -na "Google Chrome" --args --app="$APP_URL" --window-size=1480,920
elif [ -d "/Applications/Microsoft Edge.app" ]; then
  open -na "Microsoft Edge" --args --app="$APP_URL" --window-size=1480,920
elif [ -d "/Applications/Brave Browser.app" ]; then
  open -na "Brave Browser" --args --app="$APP_URL" --window-size=1480,920
else
  open "$APP_FILE"
fi
