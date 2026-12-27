"""AURA public API entrypoint for Vercel's Python runtime (Day 5).

Vercel serves this ASGI ``app`` at the project root, so FastAPI routes stay
at ``/health``, ``/schemes`` and ``/research`` with no rewrite layer (a
rewrite previously made FastAPI see the rewritten path and 404).

Adds, for public deployment only:
- per-IP rate limiting on ``POST /research`` (30 requests/minute/IP)
- CORS for the deployed frontend: any ``*.vercel.app`` origin plus localhost
  (the backend app itself also honours ``AURA_CORS_ORIGINS``)

Local development is unchanged: ``uvicorn backend.api:app --port 8000``,
or ``uvicorn main:app --port 8000`` to exercise this wrapper.
"""
from __future__ import annotations

import json
import time
from collections import defaultdict, deque

from fastapi.middleware.cors import CORSMiddleware

from backend.api import app

RATE_LIMIT = 30          # POST /research requests ...
RATE_WINDOW_SECONDS = 60  # ... per IP per minute
_hits: dict[str, deque] = defaultdict(deque)


class ResearchRateLimitMiddleware:
    """Pure-ASGI fixed-window limiter for POST /research (per client IP)."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope.get("type") == "http" and scope.get("method") == "POST" \
                and scope.get("path") == "/research":
            client = scope.get("client") or ("unknown", 0)
            ip = client[0]
            # Behind Vercel's proxy the socket peer is the proxy; prefer the
            # first forwarded-for hop when present.
            for name, value in scope.get("headers", []):
                if name == b"x-forwarded-for":
                    ip = value.decode("latin-1").split(",")[0].strip() or ip
                    break
            now = time.monotonic()
            window = _hits[ip]
            while window and now - window[0] > RATE_WINDOW_SECONDS:
                window.popleft()
            if len(window) >= RATE_LIMIT:
                body = json.dumps(
                    {"detail": "Rate limit exceeded: max 30 research "
                               "requests per minute. Please retry shortly."}
                ).encode()
                await send({"type": "http.response.start", "status": 429,
                            "headers": [(b"content-type", b"application/json"),
                                        (b"retry-after", b"60"),
                                        (b"content-length",
                                         str(len(body)).encode())]})
                await send({"type": "http.response.body", "body": body})
                return
            window.append(now)
        await self.app(scope, receive, send)


app.add_middleware(ResearchRateLimitMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://([a-z0-9-]+\.)*vercel\.app",
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

__all__ = ["app"]
