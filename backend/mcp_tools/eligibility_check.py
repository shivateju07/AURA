"""MCP tool: deterministic eligibility check for one scheme."""
from ..data_loader import load_schemes
from ..eligibility import check_scheme
TOOL = {"name": "eligibility_check", "description": "Check one scheme against a student profile with reasons",
        "input_schema": {"type": "object", "required": ["scheme_id", "profile"], "properties": {
            "scheme_id": {"type": "string"}, "profile": {"type": "object"}}}}
def eligibility_check(scheme_id, profile, schemes=None):
    for s in (schemes if schemes is not None else load_schemes()):
        if s["id"] == scheme_id:
            return check_scheme(s, profile)
    raise KeyError(f"unknown scheme_id: {scheme_id}")
