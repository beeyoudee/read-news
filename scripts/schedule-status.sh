#!/bin/sh
# Shows whether the hourly fetch is on, and the end of its log.
LABEL="com.readnews.fetch"
REPO="$(cd "$(dirname "$0")/.." && pwd)"

if launchctl print "gui/$(id -u)/$LABEL" >/dev/null 2>&1; then
  echo "Hourly fetch is ON."
else
  echo "Hourly fetch is OFF."
fi
if [ -f "$REPO/data/fetch.log" ]; then
  echo "--- last lines of data/fetch.log ---"
  tail -n 20 "$REPO/data/fetch.log"
fi
