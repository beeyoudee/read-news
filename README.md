# read-news

Ben's personal news reader for Charleston, SC. Step 1: it collects headlines
from RSS feeds and shows them as a plain list in your browser. Runs on this
Mac only.

## First-time setup

1. Open the **Terminal** app.
2. Go to the project folder (copy this line, paste, press Return):
   ```
   cd ~/Dropbox/_BUX/"Claude Code"/read-news
   ```
3. Install the building blocks (only needed once, or after an update):
   ```
   npm install
   ```

## Everyday use

All commands below are typed in Terminal, inside the project folder (step 2).

- **Get the latest news now:** `npm run fetch`
  It prints one line per feed: `ok` with how many items were new, or `FAIL`
  with the feed name and why. A failing feed doesn't stop the others.
- **Read the news:** `npm run serve`, then open http://localhost:3000 in your
  browser. Leave the Terminal window open while you read; press **Ctrl+C** in
  it to stop. Reload the page to see newly fetched items.

## Fetch automatically every hour

- **Turn on:** `npm run schedule:on`
  Fetches right away, then every hour while you're logged in to the Mac. It
  keeps working after restarts. You don't need Terminal open.
- **Turn off:** `npm run schedule:off`
- **Is it on? What happened last?** `npm run schedule:status`
  (shows on/off and the end of the log file `data/fetch.log`).

If you move the project folder or reinstall Node, run `npm run schedule:on`
again so the hourly job points at the right place.

## Adding or removing a feed

Edit `sources.json`. Each feed has a `name`, a `desk` (the section it shows
under on the page) and a `feedUrl`. Sections appear in the order desks first
appear in the file.

## Where things live

- `data/news.db` — the saved news (not in git).
- `data/fetch.log` — log of the hourly fetches.
