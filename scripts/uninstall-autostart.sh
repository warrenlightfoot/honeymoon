#!/bin/bash
# Stop the honeymoon planner's background service and remove it from login.
LABEL="com.warrenlightfoot.honeymoon"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/$LABEL.plist"
echo "Background service removed. Start it by hand with: node server.js"
