#!/bin/sh
# Turns on the hourly fetch: installs a launchd agent for the current user that
# runs `npm run fetch` every hour (and once right away). Output goes to
# data/fetch.log. Safe to run again: it replaces the existing agent.
# Turn it off with: npm run schedule:off
set -eu

LABEL="com.readnews.fetch"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
REPO="$(cd "$(dirname "$0")/.." && pwd)"
NPM="$(command -v npm || true)"
NODE="$(command -v node || true)"

if [ -z "$NPM" ] || [ -z "$NODE" ]; then
  echo "Could not find node/npm on your PATH. Run this from a Terminal where 'npm run fetch' works." >&2
  exit 1
fi

# launchd starts with a bare PATH, so hand it the folder node lives in.
NODE_DIR="$(dirname "$NODE")"
mkdir -p "$REPO/data"

xml_escape() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g'; }

PLIST_XML="<?xml version=\"1.0\" encoding=\"UTF-8\"?>
<!DOCTYPE plist PUBLIC \"-//Apple//DTD PLIST 1.0//EN\" \"http://www.apple.com/DTDs/PropertyList-1.0.dtd\">
<plist version=\"1.0\">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$(xml_escape "$NPM")</string>
    <string>run</string>
    <string>--silent</string>
    <string>fetch</string>
  </array>
  <key>WorkingDirectory</key><string>$(xml_escape "$REPO")</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>$(xml_escape "$NODE_DIR"):/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>StartInterval</key><integer>3600</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$(xml_escape "$REPO/data/fetch.log")</string>
  <key>StandardErrorPath</key><string>$(xml_escape "$REPO/data/fetch.log")</string>
</dict>
</plist>"

# READNEWS_DRY_RUN=1 prints the agent file instead of installing it (for checking).
if [ "${READNEWS_DRY_RUN:-}" = "1" ]; then
  printf '%s\n' "$PLIST_XML"
  exit 0
fi

mkdir -p "$HOME/Library/LaunchAgents"
# If it is already on, turn it off first so the new file takes effect.
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
printf '%s\n' "$PLIST_XML" > "$PLIST"
plutil -lint "$PLIST" >/dev/null
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "Hourly fetch is ON. It runs now and then every hour while you're logged in."
echo "Log: $REPO/data/fetch.log"
echo "Turn it off with: npm run schedule:off"
