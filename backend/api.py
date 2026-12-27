"""AURA FastAPI backend (Day 5, v1).

Endpoints:
  GET  /health          service + dataset status
  GET  /schemes         list schemes, filter by state / level / category
  GET  /schemes/{id}    one scheme by id
  POST /research        profile JSON -> full 4-agent pipeline result
  GET  /tools           MCP-style tool registry listing

Run: uvicorn backend.api:app --reload --port 8000
Eligibility decisions stay deterministic; no API key required.
"""
from __future__ import annotations

import os
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .data_loader import load_schemes
from .mcp_tools import REGISTRY
from .pipeline import run_aura

app = FastAPI(
    title="AURA — AI Unified Research Assistant",
    description="Multi-agent scholarship research with verified official sources. "
                "AURA guides and prepares only; users apply on official portals.",
    version="1.0.0",
)

# Local frontend dev (Next.js on :3000) + configurable extra origins.
_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
_extra = os.getenv("AURA_CORS_ORIGINS", "")
if _extra:
    _origins += [o.strip() for o in _extra.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

SCHEMES = load_schemes()
BY_ID = {s["id"]: s for s in SCHEMES}
STATES = {"AP", "TG", "KA", "KL", "TN"}


class ProfileRequest(BaseModel):
    state: Optional[str] = Field(None, description="AP/TG/KA/KL/TN")
    education_level: Optional[str] = Field(
        None, description="class_11_12/diploma/undergraduate/postgraduate")
    category: Optional[str] = Field(None, description="SC/ST/OBC/EBC/GENERAL")
    family_income_inr: Optional[int] = Field(None, ge=0)
    gender: Optional[str] = None
    minority: Optional[bool] = None
    disability: Optional[bool] = None
    marks_percent: Optional[float] = Field(None, ge=0, le=100)


class SchemeResult(BaseModel):
    scheme: dict
    status: str
    reasons: list
    unknowns: list
    failures: list
    critic_flags: list


class ResearchResponse(BaseModel):
    plan: dict
    counts: dict
    eligible: list
    possibly_eligible: list
    not_eligible: list
    document_checklist: list
    verification: dict = {}
    report_markdown: str


@app.get("/health")
def health():
    return {"status": "ok", "service": "aura", "version": app.version,
            "schemes_loaded": len(SCHEMES)}


@app.get("/schemes")
def list_schemes(state: Optional[str] = Query(None),
                 level: Optional[str] = Query(None, pattern="^(central|state)$"),
                 category: Optional[str] = Query(None)):
    out = SCHEMES
    if state:
        state = state.upper()
        if state not in STATES:
            raise HTTPException(422, f"state must be one of {sorted(STATES)}")
        out = [s for s in out if s.get("state") == state]
    if level:
        out = [s for s in out if s.get("level") == level]
    if category:
        category = category.upper()
        out = [s for s in out
               if category in ((s.get("eligibility") or {}).get("categories") or [])]
    return {"count": len(out), "schemes": out}


@app.get("/schemes/{scheme_id}")
def get_scheme(scheme_id: str):
    scheme = BY_ID.get(scheme_id)
    if scheme is None:
        raise HTTPException(404, f"scheme not found: {scheme_id}")
    return scheme


@app.post("/research", response_model=ResearchResponse)
def research(profile: ProfileRequest):
    data = profile.model_dump()
    if data.get("state"):
        data["state"] = data["state"].upper()
        if data["state"] not in STATES:
            raise HTTPException(422, f"state must be one of {sorted(STATES)}")
    if data.get("category"):
        data["category"] = data["category"].upper()
    if data.get("gender"):
        data["gender"] = data["gender"].lower()

    result = run_aura(data, schemes=SCHEMES)
    grouped = {"eligible": [], "possibly_eligible": [], "not_eligible": []}
    for item in result["results"]:
        grouped[item["result"]["status"]].append({
            "scheme": item["scheme"],
            "status": item["result"]["status"],
            "reasons": item["result"]["reasons"],
            "unknowns": item["result"]["unknowns"],
            "failures": item["result"]["failures"],
            "critic_flags": item.get("critic_flags", []),
        })
    checklist = sorted({d for key in ("eligible", "possibly_eligible")
                        for r in grouped[key] for d in r["scheme"]["documents"]})
    return {
        "plan": result["plan"],
        "counts": {k: len(v) for k, v in grouped.items()},
        **grouped,
        "document_checklist": checklist,
        "verification": result.get("verification", {}),
        "report_markdown": result["report_markdown"],
    }


@app.get("/tools")
def tools():
    return {"count": len(REGISTRY), "tools": list(REGISTRY.values())}
