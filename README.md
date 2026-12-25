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

## Run the API (Day 2, polished Day 3)
```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn backend.api:app --reload --port 8000
```
Interactive docs: http://localhost:8000/docs

| Endpoint | What it does |
|---|---|
| `GET /health` | Service + dataset status |
| `GET /schemes?state=TN&level=central&category=SC` | List schemes with filters |
| `GET /schemes/{id}` | One scheme by id |
| `POST /research` | Profile JSON -> plan, ranked eligible/possibly/not-eligible with reasons + citations, document checklist, grouped verification, exceptional critic flags, markdown report |
| `GET /tools` | MCP-style tool registry |

```bash
curl -X POST localhost:8000/research -H 'Content-Type: application/json' -d '{
  "state": "AP", "education_level": "undergraduate", "category": "OBC",
  "family_income_inr": 180000, "gender": "female",
  "minority": false, "disability": false}'
```
CORS is enabled for local frontend dev (`http://localhost:3000`); add deployed
origins via `AURA_CORS_ORIGINS` (see `.env.example`). No API key required.

## Run tests
```bash
python3 -m unittest discover -s backend/tests -t . -v          # stdlib core
.venv/bin/python -m unittest discover -s backend/tests -t . -v  # + API tests
```

## Layout
- `data/schemes.json` — curated dataset (27 schemes: 12 central + 3 per state), schema in `data/schemes.schema.json`
- `backend/eligibility.py` — deterministic rules engine (eligible / possibly / not eligible, with reasons)
- `backend/agents/` — planner, researcher, critic (official-source + deadline verification), writer
- `backend/mcp_tools/` — scheme_search, eligibility_check, document_checklist, deadline_tracker, official_source_fetch (gov domains only), with MCP-style tool registry
- `backend/pipeline.py` — `run_aura(profile)` orchestration + CLI demo
- `backend/api.py` — FastAPI app (health, schemes, research, tools) with Pydantic validation + CORS
- `backend/tests/` — stdlib unittest suite
- `docs/sample-report.md` — Day 3 sample report from a demo profile

## Honest status (Day 3 of 5)
Critic/writer report polish done and tested (24 tests: 18 core + 6 API).
Reports now open with a summary block (eligible / possibly / not-eligible counts
+ combined documents count), repeated verification notes are grouped into one
section (deadlines are not recorded for the 27 curated schemes - verify the
current cycle on the official portal; no deadline is ever invented), per-scheme
critic notes appear only for exceptional flags, and each eligible scheme has a
"Next step" line with its official apply link (guide-and-prepare only - AURA
never submits for the user). See `docs/sample-report.md` for a demo-profile
report. `POST /research` also returns a grouped `verification` object alongside
the existing fields. Tamil Nadu scheme URLs point to the specific official
portals. Benefit amounts are described generally, not invented. Schemes with
criteria a profile cannot confirm (merit, special categories) are reported as
"possibly eligible", never "eligible". No auth/rate-limiting yet - needed
before public deploy. Next: frontend, free deployment. See
`docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.

## Stack (free)
Next.js + TypeScript + Tailwind (Vercel) · Python agents · MCP tools · Supabase PostgreSQL · BYO LLM key with rules-engine fallback.
