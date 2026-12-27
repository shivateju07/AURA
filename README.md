# AURA — AI Unified Research Assistant

Multi-agent deep-research assistant that helps students find scholarships and student schemes they are actually eligible for, with verified official sources.

**Scope v1:** Scholarships + student schemes · AP, Telangana, Karnataka, Kerala, Tamil Nadu + central (NSP) · English
**Safety:** AURA guides and prepares. It never logs in as the user or submits applications. Users apply themselves on official portals.

## Live (Day 5, v1)
- **App:** https://aura-rho-pearl.vercel.app
- **API:** https://aura-api-sigma.vercel.app (`GET /health`, `POST /research`, `GET /schemes`)
- **Repo:** https://github.com/shivateju07/AURA

Frontend and API both run on Vercel's free tier. The API is the FastAPI app
served through the root `main.py` wrapper (per-IP rate limiting on
`POST /research`, CORS for the deployed frontend). Screenshots: landing,
research dashboard, scheme explorer and mobile views are in the Day 5 launch
pack; the sample report is at `docs/sample-report.md`.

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
For public deployment, `main.py` wraps the app with per-IP rate limiting
(30 `POST /research` requests/minute/IP) and CORS for `*.vercel.app` origins.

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
- `main.py` — public deployment entrypoint (Vercel Python runtime): rate limiting + deployed-frontend CORS
- `backend/tests/` — stdlib unittest suite, including Day 5 cross-state/category evaluation scenarios
- `docs/sample-report.md` — Day 3 sample report from a demo profile

## Honest status (Day 5 of 5 — v1 live)
Frontend and API are deployed free on Vercel and verified live. 32 backend
tests pass (core + API + Day 5 evaluation scenarios across AP/TG/KA/KL/TN and
SC/ST/OBC/GENERAL profiles); the frontend typechecks and builds clean.
Reports open with a summary block, repeated verification notes are grouped
into one section (deadlines are not recorded for the 27 curated schemes -
verify the current cycle on the official portal; no deadline is ever
invented), per-scheme critic notes appear only for exceptional flags, and
each eligible scheme has a "Next step" line with its official apply link
(guide-and-prepare only - AURA never submits for the user). Benefit amounts
are described generally, not invented. Schemes with criteria a profile
cannot confirm (merit, special categories) are reported as "possibly
eligible", never "eligible". Public `POST /research` is rate-limited per IP;
there is no user auth in v1 and no personal data is stored. The dataset is
curated (27 schemes), not a live government feed - always confirm the
current cycle on the official portal before applying. Next: verified
deadlines, more schemes, regional languages. See `docs/ARCHITECTURE.md`
and `docs/ROADMAP.md`.

## Stack (free)
Next.js + TypeScript + Tailwind (Vercel) · Python agents · MCP tools · Supabase PostgreSQL · BYO LLM key with rules-engine fallback.
