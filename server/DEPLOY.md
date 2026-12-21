# Zebra English - lightweight backend

Single file, zero third-party dependencies (Python 3.8+ standard library only: `http.server` + `sqlite3`).

Browser (PWA) --HTTPS--> this service --SQLite--> `zebra.db`

## Endpoints

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | - | `{ ok: true }` |
| POST | `/api/register` | `{ email, password }` | returns tokens + user; 409 if email exists |
| POST | `/api/login` | `{ email, password }` | 401 `invalid_credentials` on bad email/password |
| POST | `/api/refresh` | `{ refresh_token }` | rotates the refresh token |
| POST | `/api/logout` | (Bearer) | revokes the user's refresh tokens |
| GET | `/api/progress` | (Bearer) | `{ ok, found, state, updated_at }` or `{ ok, found:false }` |
| POST | `/api/progress` | (Bearer) `{ state }` | upsert progress for the signed-in user |

Passwords are stored as PBKDF2-HMAC-SHA256 hashes. Access tokens are short-lived HMAC-signed tokens; refresh tokens are random opaque strings stored hashed in the database. Progress rows are keyed by user id, so a token can only ever read/write its own row.

## Run locally

```bash
cd server
python server.py
```

Environment variables (all optional):

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DB_PATH` | `server/zebra.db` | SQLite file path |
| `ZEBRA_SECRET` | auto-generated | HMAC signing key for access tokens |
| `ALLOWED_ORIGIN` | `*` | CORS origin (set to your PWA origin in production) |
| `ACCESS_TTL` | `3600` | access token lifetime in seconds |
| `REFRESH_TTL` | `2592000` | refresh token lifetime in seconds |

Health check: `curl http://127.0.0.1:3000/api/health`

## Deploy to the public internet

The service must be reachable over **HTTPS** (the PWA runs on https; mixed content is blocked).

- **Render / Railway / Fly.io**: create a Python Web Service, start command `python server.py`, set the environment variables above (the platform injects `PORT` and gives you an HTTPS domain). Attach a persistent disk to `DB_PATH` so the SQLite file survives restarts.
- **Your own server**: run it behind Nginx with HTTPS. Keep the SQLite file on persistent storage.

Never commit `zebra.db` or `.zebra_secret` (both are git-ignored).

## Point the front end at it

Edit `sync-config.js` in the project root:

```js
window.ZEBRA_API_URL = 'https://your-backend-domain';
```

Leave it empty to disable cloud sync (progress stays on the device only). Then redeploy the static front end.
