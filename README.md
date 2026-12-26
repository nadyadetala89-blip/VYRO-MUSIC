# VYRO Music

A purple music-discovery PWA by VYRO, designed around a unified search experience.

## Current web features

- Responsive purple-glass interface.
- Unified search results from the public iTunes Search API, including available 30-second previews and track metadata.
- Quick search hand-offs to Spotify, SoundCloud, YouTube, Apple Music and Bandcamp.
- Search history stored locally in the browser, with individual deletion and clear-all.
- Favorites stored locally in the browser.
- Explicit-version preference: when the catalogue exposes explicit metadata, explicit versions are ranked first.
- PWA manifest and service worker.

## Important provider limitations

The current web version does not scrape Spotify, SoundCloud, YouTube Music or Bandcamp. It uses official/public catalogue access where available and opens the provider's own search page for services that do not currently have configured API credentials.

Apple/iTunes preview clips are short previews, not full-track streaming. Availability and explicit-version metadata depend on the catalogue and region. Spotify playback and full SoundCloud catalogue playback require provider-approved API access and may have account, rights, and platform restrictions. No DRM bypassing or unauthorized scraping is used.

## Development

Requirements: Node.js 22 or newer.

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Planned architecture

```text
VYRO Music
├── Web / PWA
│   ├── Search and discovery
│   ├── Local search history and favorites
│   ├── Provider integrations
│   └── Shared playback session bridge
└── iOS companion
    ├── SwiftUI app
    ├── AVPlayer playback where a permitted playable URL is available
    ├── App Group shared state
    └── WidgetKit widget + App Intents
```

## iOS widget notes

The iOS widget will be built natively with WidgetKit. A PWA cannot install a native iOS home-screen widget by itself. WidgetKit controls refresh and interaction behavior, so the design will use supported App Intents and system media controls rather than promise a permanently live, second-by-second player inside a small widget.

## Branding

VYRO Music is a separate project in the VYRO ecosystem. It is not VYROgram, VYBLOX, or VYRO School.
