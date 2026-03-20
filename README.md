# YouTube Cleaner

A Chrome extension that removes clutter from YouTube — Shorts, Explore sidebar, notifications badge, and other distractions — so you can focus on the content you care about.

## What it hides

- **Shorts** — shelf, sidebar link, tab on channel pages, and individual short items in feeds
- **Explore section** — Trending, Shopping, Music, Movies, Gaming, News, Sports, etc.
- **Sidebar noise** — "More from YouTube" section, Report history link
- **Notification bell badge**
- **Voice search button**

## Installation

1. Clone this repository
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select the cloned folder

## Tech

- Manifest V3 content script
- Pure JS + CSS, no dependencies
- Uses `MutationObserver` for dynamic page changes
