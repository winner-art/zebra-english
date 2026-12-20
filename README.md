# Zebra English — Kids English Learning PWA

A lightweight English learning web app for young children, inspired by Zebra English. It is fully static with no backend and can be installed on iOS or Android as a PWA.

## Features

- **Courses**: 12 levels / 36 units / 216 words, all open from the start — no unlocking required
- **Learning flow**: word card → repetition → listen-and-pick quiz → completion page (one tap to continue to the next unit)
- **Designed for toddlers**: large pictures, voice guidance, and image-only quiz options, so kids can use it without reading
- **Pronunciation**: uses real-voice audio first, with browser speech synthesis as a fallback
- **Progress**: stars, completed units, check-in streak, nickname, and speech rate are saved locally. The Profile page offers **Backup Progress Code** and **Restore Progress Code** for manual transfer between devices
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
| `make_icons.py` | Generates icons in all sizes (requires Pillow) |
| `icon-*.png` / `apple-touch-icon.png` / `favicon.png` | App icons |

## Privacy

The app uploads no data. All learning progress is stored on the device. Moving progress to another device is done manually by the parent using a progress code.
