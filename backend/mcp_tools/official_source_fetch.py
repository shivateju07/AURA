"""MCP tool: guarded fetcher - official domains only, no credentials."""
import urllib.request
from ..agents.critic import is_official
TOOL = {"name": "official_source_fetch", "description": "Fetch an official government page for verification (gov domains only)",
        "input_schema": {"type": "object", "required": ["url"], "properties": {"url": {"type": "string"}}}}
def official_source_fetch(url, timeout=10, max_bytes=200_000):
    if not is_official(url):
        raise ValueError(f"refusing non-official domain: {url}")
    req = urllib.request.Request(url, headers={"User-Agent": "AURA-verification/0.1"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310 - official domains only
        return resp.read(max_bytes).decode("utf-8", errors="replace")
