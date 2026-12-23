"""MCP tool: search curated schemes."""
from ..data_loader import load_schemes
TOOL = {"name": "scheme_search", "description": "Search curated verified schemes by state/level/category",
        "input_schema": {"type": "object", "properties": {
            "state": {"type": ["string", "null"]}, "level": {"type": ["string", "null"]},
            "category": {"type": ["string", "null"]}}}}
def scheme_search(state=None, level=None, category=None, schemes=None):
    out = []
    for s in (schemes if schemes is not None else load_schemes()):
        if state and s.get("state") not in (None, state):
            continue
        if level and s["level"] != level:
            continue
        cats = (s.get("eligibility") or {}).get("categories")
        if category and cats and category not in cats:
            continue
        out.append(s)
    return out
