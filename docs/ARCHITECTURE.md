# AURA Architecture

User profile (state, education level, course, income, category, gender, disability, minority status)
  -> Planner agent: builds research plan + eligibility questions
  -> Researcher agent: MCP tools search curated dataset first, then official sources
  -> Critic agent: verifies eligibility logic, deadlines, source officialness, last-verified date
  -> Writer agent: ranked report with citations, document checklist, apply steps, official links

## MCP tools
- scheme_search: query curated dataset by state/level/category/income
- official_source_fetch: fetch and extract an official portal page
- eligibility_check: deterministic rules evaluation with reasons
- document_checklist: required documents per scheme
- deadline_tracker: closing soon / expired flags

## Data model (data/schemes.schema.json)
Every scheme: id, name, provider, level (central/state), state, category, education levels,
eligibility rules, benefits, documents, deadline, official apply URL, source URL, last_verified.

## Accuracy rules
- Official sources only (gov.in / state portals / NSP).
- No scheme shown without source URL + last_verified date.
- Expired deadlines flagged, never hidden.
- LLM explains; deterministic rules decide eligibility.
