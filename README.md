# AURA — AI Unified Research Assistant

Multi-agent deep-research assistant that helps students find scholarships and student schemes they are actually eligible for, with verified official sources.

**Scope v1:** Scholarships + student schemes · AP, Telangana, Karnataka, Kerala, Tamil Nadu + central (NSP) · English
**Safety:** AURA guides and prepares. It never logs in as the user or submits applications. Users apply themselves on official portals.

## Agents
Planner → Researcher → Critic → Writer, using MCP-style tools over a curated verified dataset plus live official-source checks.
Eligibility decisions are deterministic rules (`backend/eligibility.py`); an optional LLM
(`AURA_LLM_API_KEY`, OpenAI-compatible) may polish wording but never decides eligibility.
Everything works with no API key and no pip installs — pure Python stdlib.

## Run the demo
```bash
cd aura
python3 -m backend.pipeline
```
Runs the full pipeline on a sample profile (AP, undergraduate, OBC, income Rs 1.8L, female)
and prints a ranked markdown report with citations and a document checklist.

## Run tests
```bash
python3 -m unittest discover -s backend/tests -t . -v
```

## Layout
- `data/schemes.json` — curated dataset (27 schemes: 12 central + 3 per state), schema in `data/schemes.schema.json`
- `backend/eligibility.py` — deterministic rules engine (eligible / possibly / not eligible, with reasons)
- `backend/agents/` — planner, researcher, critic (official-source + deadline verification), writer
- `backend/mcp_tools/` — scheme_search, eligibility_check, document_checklist, deadline_tracker, official_source_fetch (gov domains only), with MCP-style tool registry
- `backend/pipeline.py` — `run_aura(profile)` orchestration + CLI demo
- `backend/tests/` — stdlib unittest suite

## Honest status (Day 1 of 5)
Backend foundation working and tested. Deadlines are intentionally `null` until verified
against the current cycle on official portals; benefit amounts are described generally,
not invented. Schemes with criteria a profile cannot confirm (merit, special categories)
are reported as "possibly eligible", never "eligible". Next: FastAPI layer, frontend,
free deployment. See `docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.

## Stack (free)
Next.js + TypeScript + Tailwind (Vercel) · Python agents · MCP tools · Supabase PostgreSQL · BYO LLM key with rules-engine fallback.
