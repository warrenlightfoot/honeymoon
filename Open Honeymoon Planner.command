#!/bin/bash
# Double-click to open the honeymoon planner. Starts it first if it isn't already running.
cd "$(dirname "$0")"
if ! curl -s -o /dev/null -H 'Host: localhost:4748' http://127.0.0.1:4748/local/status; then
  mkdir -p logs
  nohup "$(command -v node || echo "$HOME/.local/bin/node")" server.js >> logs/server.log 2>&1 &
  sleep 1
fi
open "http://localhost:4748"
