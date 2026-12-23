"""MCP tool: deadline status flags."""
from datetime import date
from ..data_loader import load_schemes
TOOL = {"name": "deadline_tracker", "description": "Flag expired/upcoming/unrecorded deadlines",
        "input_schema": {"type": "object", "properties": {"today": {"type": ["string", "null"]}}}}
def deadline_tracker(schemes=None, today=None):
    today = today or date.today()
    out = []
    for s in (schemes if schemes is not None else load_schemes()):
        deadline = s.get("deadline")
        if not deadline:
            status = "unrecorded_verify_on_portal"
        elif date.fromisoformat(deadline) < today:
            status = "expired"
        else:
            status = "open"
        out.append({"scheme_id": s["id"], "deadline": deadline, "status": status})
    return out
