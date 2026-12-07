#!/bin/sh
# Turns off the hourly fetch and removes the launchd agent file.
set -eu

LABEL="com.readnews.fetch"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

if launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null; then
  echo "Stopped the hourly fetch."
else
  echo "The hourly fetch was not running."
fi
if [ -f "$PLIST" ]; then
  rm "$PLIST"
  echo "Removed $PLIST"
fi
echo "Hourly fetch is OFF. Turn it back on with: npm run schedule:on"
