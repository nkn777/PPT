#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LAUNCHER="$DIR/Launch_ProposalForge_Linux.sh"
chmod +x "$LAUNCHER"

DESKTOP_CONTENT="[Desktop Entry]
Version=1.0
Type=Application
Name=ProposalForge AI
Comment=100% Offline Executive PPT Automation Studio
Exec="$LAUNCHER"
Path=$DIR
Icon=x-office-presentation
Terminal=false
Categories=Office;Presentation;
"

APP_MENU_DIR="${HOME}/.local/share/applications"
mkdir -p "$APP_MENU_DIR"
printf "%s" "$DESKTOP_CONTENT" > "$APP_MENU_DIR/proposalforge-ai.desktop"
chmod +x "$APP_MENU_DIR/proposalforge-ai.desktop"

if [ -d "${HOME}/Desktop" ]; then
  printf "%s" "$DESKTOP_CONTENT" > "${HOME}/Desktop/ProposalForge_AI.desktop"
  chmod +x "${HOME}/Desktop/ProposalForge_AI.desktop"
fi

echo "ProposalForge AI shortcut installed in your Applications menu (and ~/Desktop if present)."
