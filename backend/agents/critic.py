"""Critic agent: verification flags. Never invents facts."""
from datetime import date
from urllib.parse import urlparse
OFFICIAL_SUFFIXES = (".gov.in", ".nic.in", ".ac.in")
OFFICIAL_HOSTS = {"scholarships.gov.in", "www.online-inspire.gov.in"}
def is_official(url: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    return host in OFFICIAL_HOSTS or host.endswith(OFFICIAL_SUFFIXES)
def critique(evaluated: list, today=None) -> list:
    today = today or date.today()
    out = []
    for item in evaluated:
        s, flags = item["scheme"], []
        if not is_official(s.get("source_url", "")):
            flags.append("source_url is not an official government domain")
        if not is_official(s.get("official_apply_url", "")):
            flags.append("official_apply_url is not an official government domain")
        if not s.get("last_verified"):
            flags.append("missing last_verified date")
        deadline = s.get("deadline")
        if deadline:
            try:
                if date.fromisoformat(deadline) < today:
                    flags.append(f"deadline {deadline} has passed - check for next cycle")
            except ValueError:
                flags.append(f"unparseable deadline: {deadline}")
        else:
            flags.append("deadline not recorded - verify current cycle on official portal")
        if item["result"]["status"] == "eligible" and item["result"]["unknowns"]:
            flags.append("marked eligible despite unknown criteria - investigate")
        out.append({**item, "critic_flags": flags})
    return out
