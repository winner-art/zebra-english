#!/usr/bin/env python3
"""
Zebra English - progress sync API.

Browser (PWA) --HTTPS--> this service --rediss://--> Valkey/Redis.

The Redis URI is read ONLY from the VALKEY_URI environment variable so no
credentials are ever committed to the public repository.

Endpoints:
  GET  /api/health?code=XXXXXX      -> { ok, found, updatedAt }
  GET  /api/progress?code=XXXXXX    -> { ok, found, state }
  POST /api/progress                -> body { code, state } -> { ok, updatedAt }
"""
import os
import json
import time
import re
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

import redis

VALKEY_URI = os.environ.get("VALKEY_URI", "")
if not VALKEY_URI:
    raise SystemExit("VALKEY_URI environment variable is required")

# Aiven gives valkeys:// ; the redis-py client expects rediss://
URI = VALKEY_URI.replace("valkeys://", "rediss://", 1)

r = redis.Redis.from_url(
    URI,
    decode_responses=True,
    socket_connect_timeout=10,
    socket_timeout=10,
    ssl_cert_reqs=None,  # Aiven uses a private CA; verify via TLS transport only
)

PREFIX = "zebra:progress:v1:"
CODE_RE = re.compile(r"^[A-Z0-9]{6,12}$")
MAX_BODY = 64 * 1024
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")


def now():
    return int(time.time())


def key_of(code):
    return PREFIX + code


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", ALLOWED_ORIGIN)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "86400")

    def _send(self, status, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self._cors()
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        qs = parse_qs(u.query)
        code = (qs.get("code") or [""])[0].strip().upper()

        if u.path == "/api/health":
            return self._send(200, {"ok": True, "service": "zebra-sync", "time": now()})

        if u.path not in ("/api/progress", "/api/meta"):
            return self._send(404, {"ok": False, "error": "not found"})

        if not CODE_RE.match(code):
            return self._send(400, {"ok": False, "error": "invalid code"})

        try:
            raw = r.get(key_of(code))
        except Exception as e:
            return self._send(500, {"ok": False, "error": "storage error: %s" % e})

        if raw is None:
            return self._send(200, {"ok": True, "found": False, "state": None, "updatedAt": None})

        try:
            state = json.loads(raw)
        except Exception:
            state = None

        meta_raw = r.get(key_of(code) + ":meta") or "{}"
        try:
            meta = json.loads(meta_raw)
        except Exception:
            meta = {}

        if u.path == "/api/meta":
            return self._send(200, {"ok": True, "found": True, "meta": meta})

        return self._send(200, {"ok": True, "found": True, "state": state, "updatedAt": meta.get("t")})

    def do_POST(self):
        u = urlparse(self.path)
        if u.path != "/api/progress":
            return self._send(404, {"ok": False, "error": "not found"})

        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > MAX_BODY:
            return self._send(413, {"ok": False, "error": "invalid body size"})

        try:
            data = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return self._send(400, {"ok": False, "error": "invalid json"})

        code = str(data.get("code", "")).strip().upper()
        state = data.get("state")
        if not CODE_RE.match(code):
            return self._send(400, {"ok": False, "error": "invalid code"})
        if not isinstance(state, dict):
            return self._send(400, {"ok": False, "error": "invalid state"})

        blob = json.dumps(state, ensure_ascii=False, separators=(",", ":"))
        if len(blob.encode("utf-8")) > MAX_BODY:
            return self._send(413, {"ok": False, "error": "state too large"})

        ts = now()
        meta = json.dumps({"t": ts, "sha": hashlib.sha256(blob.encode("utf-8")).hexdigest()[:12]})
        try:
            pipe = r.pipeline()
            pipe.set(key_of(code), blob)
            pipe.set(key_of(code) + ":meta", meta)
            pipe.execute()
        except Exception as e:
            return self._send(500, {"ok": False, "error": "storage error: %s" % e})

        return self._send(200, {"ok": True, "updatedAt": ts})


def main():
    r.ping()
    port = int(os.environ.get("PORT", "3000"))
    srv = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print("Zebra sync API listening on 0.0.0.0:%d" % port, flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
