"""MCP-style tool registry for AURA."""
from . import scheme_search, eligibility_check, document_checklist, deadline_tracker, official_source_fetch
TOOLS = [m.TOOL for m in (scheme_search, eligibility_check, document_checklist, deadline_tracker, official_source_fetch)]
REGISTRY = {t["name"]: t for t in TOOLS}
