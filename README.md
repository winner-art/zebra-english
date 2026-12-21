# Zebra English — Kids English Learning PWA

A lightweight English learning web app for young children, inspired by Zebra English. It is fully static with no backend and can be installed on iOS or Android as a PWA.

## Features

- **Courses**: 12 levels / 36 units / 216 words, all open from the start — no unlocking required
- **Learning flow**: word card → repetition → listen-and-pick quiz → completion page (one tap to continue to the next unit)
- **Designed for toddlers**: large pictures, voice guidance, and image-only quiz options, so kids can use it without reading
- **Pronunciation**: uses real-voice audio first, with browser speech synthesis as a fallback
- **Accounts & progress**: email sign-in via Supabase Auth is required each time the app opens. Progress (stars, completed units, streak, nickname, speech rate) is tied to the signed-in user: signing in restores the saved progress, and a **Sync Progress** button uploads the current progress to the account. Row-level access ensures users can only read and write their own progress. The Profile page also keeps **Backup Progress Code** / **Restore Progress Code** as a manual, server-free fallback
- **PWA**: installable on the home screen, with offline caching and automatic updates

## Run locally

Open `index.html` directly in a browser. For Service Worker support, a local HTTP server is recommended:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080/`.

## Files

| File | Description |
| --- | --- |
| `index.html` | Page shell and SVG icon sprites |
| `app.js` | App logic, state, audio, learning flow, quiz, progress codes |
| `data.js` | Course, unit, and word data |
| `styles.css` | All styles |
| `manifest.webmanifest` | PWA install configuration |
| `sw.js` | Service Worker cache and updates |
| `sync-config.js` | Optional Supabase URL and anon key for cloud sync |
| `supabase/` | One-click SQL setup for cloud sync |
| `make_icons.py` | Generates icons in all sizes (requires Pillow) |
| `icon-*.png` / `apple-touch-icon.png` / `favicon.png` | App icons |

## Privacy

Learning progress is stored on the device. If cloud sync is configured, a sign-in with email/password is required each time the app opens; the session lives only in memory (never saved), so closing or refreshing the app signs you out. Progress is saved to your own Supabase project keyed by the authenticated user id: signing in restores the saved progress, and the **Sync Progress** button uploads the current progress to the account. The database exposes only two limited functions that use `auth.uid()`, so one user can never read or write another user's progress. The password is never stored. Without cloud sync, moving progress between devices is done manually with a progress code.
