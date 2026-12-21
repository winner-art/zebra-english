# Zebra English — Kids English Learning PWA

A lightweight English learning web app for young children, inspired by Zebra English. It is fully static with no backend and can be installed on iOS or Android as a PWA.

## Features

- **Courses**: 12 levels / 36 units / 216 words, all open from the start — no unlocking required
- **Learning flow**: word card → repetition → listen-and-pick quiz → completion page (one tap to continue to the next unit)
- **Designed for toddlers**: large pictures, voice guidance, and image-only quiz options, so kids can use it without reading
- **Pronunciation**: uses real-voice audio first, with browser speech synthesis as a fallback
- **Accounts & progress**: email sign-in is required each time the app opens. Progress (stars, completed units, streak, nickname, speech rate) is tied to the signed-in user: signing in restores the saved progress, and a **Sync Progress** button uploads the current progress to the account. Progress is also saved automatically when a lesson is completed. The Profile page keeps **Backup Progress Code** / **Restore Progress Code** as a manual, server-free fallback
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
| `sync-config.js` | Backend URL for cloud sync (`ZEBRA_API_URL`); leave empty to disable sync |
| `server/` | Single-file Python backend (sign-in + progress, SQLite, no dependencies) |
| `make_icons.py` | Generates icons in all sizes (requires Pillow) |
| `icon-*.png` / `apple-touch-icon.png` / `favicon.png` | App icons |

## Privacy

Learning progress is stored on the device. If cloud sync is configured, a sign-in with email/password is required each time the app opens; the session is kept on the device so you stay signed in until you sign out. Progress is saved to the app's own backend keyed by the authenticated user: signing in restores the saved progress, completing a lesson saves automatically, and the **Sync Progress** button uploads the current progress to the account. Passwords are stored as salted PBKDF2 hashes, access tokens are short-lived, and each user can only read or write their own progress. Without cloud sync, moving progress between devices is done manually with a progress code.
