# VYRO Music

A purple, modern music-discovery experience by VYRO. The project is being built as two connected parts:

- **Web app / PWA:** a responsive music-discovery interface.
- **iOS companion app:** a native SwiftUI app with a WidgetKit home-screen widget and shared playback state.

## Current status

The first web foundation is in place:

- Responsive VYRO purple-glass interface.
- Search entry point for Spotify and SoundCloud.
- Provider hand-off links for searches.
- PWA manifest and basic service worker.
- GitHub Actions web build workflow.

**Important:** provider hand-off search is the current first-stage implementation. It does not yet return a unified catalogue of track metadata or play Spotify/SoundCloud audio inside VYRO Music. Those integrations require supported provider access and must respect their API, authentication, and playback rules.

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
│   ├── Search and discovery UI
│   ├── Provider integrations
│   └── Shared playback session bridge
└── iOS companion
    ├── SwiftUI app
    ├── AVPlayer playback where a permitted playable URL is available
    ├── App Group shared state
    └── WidgetKit widget + App Intents
```

## iOS widget notes

The iOS widget will be built natively with WidgetKit. A PWA cannot install a native iOS home-screen widget by itself. WidgetKit also controls refresh and interaction behavior, so the design will use supported App Intents and system media controls rather than promise a permanently live, second-by-second player inside a small widget.

## Provider integration

Spotify and SoundCloud access will be implemented only through supported APIs, SDKs, or official playback/deep-link flows. Spotify playback availability depends on Spotify's platform rules and account requirements. SoundCloud playback depends on the track's permissions and available API access. No DRM bypassing or unauthorized scraping is part of this project.

## Build automation

The web workflow builds on GitHub Actions. The iOS workflow will use a macOS runner. An unsigned build can be useful for CI validation, but installing an iOS app on a physical iPhone requires an appropriate signing and distribution path.

## Branding

VYRO Music is a separate project in the VYRO ecosystem. It is not VYROgram, VYBLOX, or VYRO School.
