#!/usr/bin/env python3
"""
Zebra English - lightweight backend (single file, zero third-party deps).

Browser (PWA) --HTTPS--> this service --sqlite--> data file

Endpoints:
  GET  /api/health                       -> { ok:true }
  POST /api/register  {email,password}   -> { ok, access_token, refresh_token, expires_in, user }
  POST /api/login     {email,password}   -> { ok, access_token, refresh_token, expires_in, user }
  POST /api/refresh   {refresh_token}    -> { ok, access_token, refresh_token, expires_in, user }
  POST /api/logout    (Bearer)           -> { ok:true }
  GET  /api/progress  (Bearer)           -> { ok:true, found, state, updated_at } | { ok:true, found:false }
  POST /api/progress  (Bearer) {state}   -> { ok:true, updated_at }

Security notes:
  - Passwords are stored as PBKDF2-HMAC-SHA256 hashes (never plaintext).
  - Access tokens are short-lived HMAC-signed tokens (stateless, verify only).
  - Refresh tokens are random opaque strings stored (hashed) in the DB.
  - Progress rows are keyed by user id; a token only ever sees its own row.
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

# ---------- configuration ----------
PORT = int(os.environ.get("PORT", "3000"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "zebra.db"))
SECRET = os.environ.get("ZEBRA_SECRET", "").strip()
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*").strip()
ACCESS_TTL = int(os.environ.get("ACCESS_TTL", "3600"))      # seconds
REFRESH_TTL = int(os.environ.get("REFRESH_TTL", str(30 * 24 * 3600)))  # seconds
MAX_BODY = 64 * 1024

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
PBKDF2_ITER = 120_000


# ---------- database ----------
def db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    with db() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                pw_hash TEXT NOT NULL,
                created_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS refresh_tokens (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS progress (
                user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                state TEXT NOT NULL,
                updated_at INTEGER NOT NULL
            );
            """
        )
        c.commit()


# ---------- crypto helpers ----------
def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITER)
    return salt.hex() + ":" + dk.hex()


def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, dk_hex = stored.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(dk_hex)
    except Exception:
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITER)
    return hmac.compare_digest(actual, expected)


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _unb64(text: str) -> bytes:
    pad = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + pad)


def make_access_token(user_id: str, email: str) -> tuple[str, int]:
    exp = int(time.time()) + ACCESS_TTL
    payload = _b64(json.dumps({"sub": user_id, "email": email, "exp": exp}, separators=(",", ":")).encode())
    sig = _b64(hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).digest())
    return payload + "." + sig, exp


def verify_access_token(token: str):
    if not token or "." not in token:
        return None
    payload, sig = token.rsplit(".", 1)
    expect = _b64(hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expect):
        return None
    try:
        data = json.loads(_unb64(payload))
    except Exception:
        return None
    if not data.get("sub") or int(data.get("exp", 0)) < int(time.time()):
        return None
    return data


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def issue_refresh(user_id: str) -> str:
    token = secrets.token_urlsafe(32)
    with db() as c:
        c.execute(
            "INSERT INTO refresh_tokens (token_hash, user_id, expires_at) VALUES (?,?,?)",
            (_token_hash(token), user_id, int(time.time()) + REFRESH_TTL),
        )
        c.commit()
    return token


def auth_response(user_id: str, email: str) -> dict:
    access, exp = make_access_token(user_id, email)
    refresh = issue_refresh(user_id)
    return {
        "ok": True,
        "access_token": access,
        "refresh_token": refresh,
        "expires_in": max(0, exp - int(time.time())),
        "user": {"id": user_id, "email": email},
    }


def bearer_user(headers):
    auth = headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    data = verify_access_token(auth[7:].strip())
    return data.get("sub") if data else None


# ---------- request handler ----------
class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        sys.stderr.write("[%s] %s\n" % (self.log_date_time_string(), fmt % args))

    # -- helpers --
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

    def _send(self, status: int, obj: dict):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            return None
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            return None
        return data if isinstance(data, dict) else None

    def _path(self):
        return urlparse(self.path).path

    # -- HTTP verbs --
    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = self._path()
        if path == "/api/health":
            return self._send(200, {"ok": True})
        if path == "/api/progress":
            uid = bearer_user(self.headers)
            if not uid:
                return self._send(401, {"ok": False, "error": "unauthorized"})
            with db() as c:
                row = c.execute("SELECT state, updated_at FROM progress WHERE user_id=?", (uid,)).fetchone()
            if not row:
                return self._send(200, {"ok": True, "found": False})
            try:
                state = json.loads(row["state"])
            except Exception:
                return self._send(500, {"ok": False, "error": "bad_state"})
            return self._send(200, {"ok": True, "found": True, "state": state, "updated_at": row["updated_at"]})
        return self._send(404, {"ok": False, "error": "not_found"})

    def do_POST(self):
        path = self._path()
        if path == "/api/register":
            return self._register()
        if path == "/api/login":
            return self._login()
        if path == "/api/refresh":
            return self._refresh()
        if path == "/api/logout":
            return self._logout()
        if path == "/api/progress":
            return self._save_progress()
        return self._send(404, {"ok": False, "error": "not_found"})

    # -- endpoints --
    def _register(self):
        data = self._read_json()
        if not data:
            return self._send(400, {"ok": False, "error": "bad_request"})
        email = str(data.get("email", "")).strip().lower()
        password = str(data.get("password", ""))
        if not EMAIL_RE.match(email) or len(email) > 254:
            return self._send(400, {"ok": False, "error": "invalid_email"})
        if len(password) < 6:
            return self._send(400, {"ok": False, "error": "weak_password"})
        uid = secrets.token_hex(16)
        try:
            with db() as c:
                c.execute(
                    "INSERT INTO users (id, email, pw_hash, created_at) VALUES (?,?,?,?)",
                    (uid, email, hash_password(password), int(time.time())),
                )
                c.commit()
        except sqlite3.IntegrityError:
            return self._send(409, {"ok": False, "error": "email_exists"})
        return self._send(200, auth_response(uid, email))

    def _login(self):
        data = self._read_json()
        if not data:
            return self._send(400, {"ok": False, "error": "bad_request"})
        email = str(data.get("email", "")).strip().lower()
        password = str(data.get("password", ""))
        with db() as c:
            row = c.execute("SELECT id, pw_hash FROM users WHERE email=?", (email,)).fetchone()
        # Same generic answer for unknown email and wrong password (no account enumeration).
        if not row or not verify_password(password, row["pw_hash"]):
            return self._send(401, {"ok": False, "error": "invalid_credentials"})
        return self._send(200, auth_response(row["id"], email))

    def _refresh(self):
        data = self._read_json()
        if not data:
            return self._send(400, {"ok": False, "error": "bad_request"})
        token = str(data.get("refresh_token", ""))
        th = _token_hash(token)
        with db() as c:
            row = c.execute(
                "SELECT user_id, expires_at FROM refresh_tokens WHERE token_hash=?", (th,)
            ).fetchone()
            if not row or row["expires_at"] < int(time.time()):
                return self._send(401, {"ok": False, "error": "invalid_token"})
            # rotate: consume the old refresh token
            c.execute("DELETE FROM refresh_tokens WHERE token_hash=?", (th,))
            c.commit()
            user = c.execute("SELECT id, email FROM users WHERE id=?", (row["user_id"],)).fetchone()
        if not user:
            return self._send(401, {"ok": False, "error": "invalid_token"})
        return self._send(200, auth_response(user["id"], user["email"]))

    def _logout(self):
        uid = bearer_user(self.headers)
        if not uid:
            return self._send(401, {"ok": False, "error": "unauthorized"})
        with db() as c:
            c.execute("DELETE FROM refresh_tokens WHERE user_id=?", (uid,))
            c.commit()
        return self._send(200, {"ok": True})

    def _save_progress(self):
        uid = bearer_user(self.headers)
        if not uid:
            return self._send(401, {"ok": False, "error": "unauthorized"})
        data = self._read_json()
        if not data or not isinstance(data.get("state"), dict):
            return self._send(400, {"ok": False, "error": "bad_request"})
        state = data["state"]
        now = int(time.time())
        with db() as c:
            c.execute(
                "INSERT INTO progress (user_id, state, updated_at) VALUES (?,?,?) "
                "ON CONFLICT(user_id) DO UPDATE SET state=excluded.state, updated_at=excluded.updated_at",
                (uid, json.dumps(state, ensure_ascii=False), now),
            )
            c.commit()
        return self._send(200, {"ok": True, "updated_at": now})


def main():
    global SECRET
    init_db()
    if not SECRET:
        # Generate and persist a random secret so tokens stay valid across restarts.
        secret_file = os.path.join(BASE_DIR, ".zebra_secret")
        if os.path.exists(secret_file):
            SECRET = open(secret_file, "r", encoding="utf-8").read().strip()
        if not SECRET:
            SECRET = secrets.token_hex(32)
            try:
                with open(secret_file, "w", encoding="utf-8") as f:
                    f.write(SECRET)
            except Exception:
                pass
    print("Zebra backend listening on 0.0.0.0:%d (db=%s)" % (PORT, DB_PATH), flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
