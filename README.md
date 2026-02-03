# Narcissist

> Because self-love is important.

A Chrome extension that automatically likes your own tweets on Twitter/X. Yes, it's exactly what it sounds like.

![Narcissist](icons/icon128.png)

## Why?

You put effort into your tweets. Why shouldn't you be the first to appreciate them? This extension removes the manual labor of liking your own content and lets you focus on what really matters - creating more content to like.

## Features

- **Auto-likes your tweets** - As soon as your tweet appears on screen, it gets liked
- **Configurable username** - Works with any Twitter/X account
- **Toggle on/off** - Sometimes you want to manually decide (weird, but okay)
- **Lightweight** - No background processes, no API calls, just pure DOM magic
- **Privacy-focused** - No data collection, no external requests, everything runs locally

## Installation

### From Source (Developer Mode)

1. Download or clone this repository
   ```bash
   git clone https://github.com/somyatwts/narcissist.git
   ```

2. Open Chrome and navigate to `chrome://extensions`

3. Enable **Developer mode** (toggle in top right corner)

4. Click **Load unpacked**

5. Select the `narcissist` folder

6. Click the extension icon and set your Twitter username

7. That's it. Go tweet something and watch the magic happen.

## Usage

1. Click the extension icon in your Chrome toolbar
2. Enter your Twitter username (without the @)
3. Make sure the toggle is ON
4. Browse Twitter normally - your tweets will be auto-liked

## How It Works

The extension runs a content script on twitter.com and x.com that:

1. Watches for new tweets appearing on the page using MutationObserver
2. Checks if the tweet author matches your username
3. If it's your tweet and not already liked, clicks the like button
4. Adds a small random delay to appear more human-like

## Limitations

- Only works when you're actively browsing Twitter/X
- Requires you to be logged into Twitter/X
- Won't like tweets posted while you're away (it's not an API-based solution)

## Privacy

This extension:
- Does NOT collect any data
- Does NOT make any external network requests
- Does NOT require any special permissions beyond storage (for settings)
- Runs entirely in your browser

## Contributing

Found a bug? Have an idea? Feel free to open an issue or submit a PR.

## License

MIT License - Do whatever you want with it.

---

*Made with equal parts irony and genuine utility by [@somyatwts](https://twitter.com/somyatwts)*
