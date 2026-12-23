"""MCP tool: combined document checklist for scheme ids."""
from ..data_loader import load_schemes
TOOL = {"name": "document_checklist", "description": "Combined deduplicated document checklist for given schemes",
        "input_schema": {"type": "object", "required": ["scheme_ids"], "properties": {
            "scheme_ids": {"type": "array", "items": {"type": "string"}}}}}
def document_checklist(scheme_ids, schemes=None):
    by_id = {s["id"]: s for s in (schemes if schemes is not None else load_schemes())}
    docs = {}
    for sid in scheme_ids:
        if sid not in by_id:
            raise KeyError(f"unknown scheme_id: {sid}")
        for d in by_id[sid]["documents"]:
            docs.setdefault(d, []).append(sid)
    return [{"document": d, "needed_for": sorted(ids)} for d, ids in sorted(docs.items())]
