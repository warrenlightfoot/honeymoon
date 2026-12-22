#!/bin/bash
# Keep the honeymoon planner running in the background at http://localhost:4748 (starts at login,
# restarts if it stops), next to Finance Hub at :4747. Per-user LaunchAgent: no admin rights needed.
# Undo with scripts/uninstall-autostart.sh
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NODE="$(command -v node || echo "$HOME/.local/bin/node")"
LABEL="com.warrenlightfoot.honeymoon"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
mkdir -p "$APP_DIR/logs" "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>$NODE</string><string>$APP_DIR/server.js</string></array>
  <key>WorkingDirectory</key><string>$APP_DIR</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>$APP_DIR/logs/server.log</string>
  <key>StandardErrorPath</key><string>$APP_DIR/logs/server.log</string>
</dict></plist>
PL
# Stop a copy started by hand (this app's server only) so the port is free.
pkill -f "$APP_DIR/server.js" 2>/dev/null || true
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "The honeymoon planner now runs in the background at http://localhost:4748 (and starts at login)."
