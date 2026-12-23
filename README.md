# AURA — AI Unified Research Assistant

Multi-agent deep-research assistant that helps students find scholarships and student schemes they are actually eligible for, with verified official sources.

**Scope v1:** Scholarships + student schemes · AP, Telangana, Karnataka, Kerala, Tamil Nadu + central (NSP) · English
**Safety:** AURA guides and prepares. It never logs in as the user or submits applications. Users apply themselves on official portals.

## Agents
Planner → Researcher → Critic → Writer, using MCP tools over a curated verified dataset plus live official-source checks.

## Stack (free)
Next.js + TypeScript + Tailwind (Vercel) · Python FastAPI agents · MCP tool servers · Supabase PostgreSQL · BYO LLM key with rules-engine fallback.

Status: skeleton + dataset structure. See docs/ARCHITECTURE.md and docs/ROADMAP.md.
