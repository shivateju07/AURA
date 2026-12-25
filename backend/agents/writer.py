"""Writer agent: ranked markdown report with citations. Optional LLM hook.

Works fully without an API key. If AURA_LLM_API_KEY is set, a future
version may polish wording via an OpenAI-compatible endpoint; eligibility
decisions always come from the deterministic rules engine.
"""
import os
from .critic import grouped_verification
def _section(title, items, show_failures=False, next_steps=False):
    lines = [f"## {title} ({len(items)})", ""]
    for item in items:
        s, r = item["scheme"], item["result"]
        lines.append(f"### {s['name']}")
        lines.append(f"- Provider: {s['provider']} | Level: {s['level']}" + (f" | State: {s['state']}" if s.get("state") else ""))
        lines.append(f"- Benefits: {s['benefits']}")
        for reason in r["reasons"]:
            lines.append(f"- Why you match: {reason}")
        for unknown in r["unknowns"]:
            lines.append(f"- Needs confirmation: {unknown}")
        if show_failures:
            for failure in r["failures"]:
                lines.append(f"- Why not: {failure}")
        lines.append(f"- Documents: {', '.join(s['documents'])}")
        lines.append(f"- Apply (official): {s['official_apply_url']}")
        lines.append(f"- Source: {s['source_url']} (last verified {s['last_verified']})")
        if next_steps:
            lines.append(f"- Next step: keep these documents ready ({', '.join(s['documents'])}) "
                         f"and apply yourself on the official portal: {s['official_apply_url']} "
                         f"- AURA guides and prepares only, it never submits for you.")
        for flag in item.get("critic_flags", []):
            lines.append(f"- Critic note: {flag}")
        lines.append("")
    return lines
def write_report(profile: dict, critiqued: list, plan: dict, verification: dict = None) -> str:
    eligible = [i for i in critiqued if i["result"]["status"] == "eligible"]
    possibly = [i for i in critiqued if i["result"]["status"] == "possibly_eligible"]
    not_eligible = [i for i in critiqued if i["result"]["status"] == "not_eligible"]
    docs = sorted({d for i in eligible + possibly for d in i["scheme"]["documents"]})
    verification = verification if verification is not None else grouped_verification(critiqued)
    lines = ["# AURA Scholarship Report", "",
             "AURA guides and prepares only - apply yourself on the official portal. "
             "Always verify current-year guidelines and deadlines on the official source.", "",
             "## Summary", "",
             f"- Eligible: {len(eligible)}",
             f"- Possibly eligible: {len(possibly)}",
             f"- Not eligible: {len(not_eligible)}",
             f"- Combined documents to prepare: {len(docs)}", ""]
    missing = verification.get("deadline_not_recorded", {})
    if missing.get("count"):
        lines += ["## Verification", "",
                  f"- {missing['note']} - applies to {missing['count']} scheme(s) in this report.", ""]
    if plan.get("missing_questions"):
        lines += ["## Answer these to sharpen results", ""]
        lines += [f"- {q}" for q in plan["missing_questions"]] + [""]
    lines += _section("Eligible", eligible, next_steps=True)
    lines += _section("Possibly eligible - confirm missing details", possibly)
    # Combined document checklist from eligible + possibly (docs computed above)
    lines += ["## Combined document checklist", ""] + [f"- [ ] {d}" for d in docs] + [""]
    lines += ["## How to apply", "",
              "1. Open the official apply link for the scheme.",
              "2. Register with your own details on the official portal.",
              "3. Fill the form, upload documents, and submit yourself.",
              "4. Save the acknowledgement and track status on the same portal.", ""]
    lines += _section("Not eligible (with reasons)", not_eligible, show_failures=True)
    if os.environ.get("AURA_LLM_API_KEY"):
        lines.append("<!-- LLM key detected: wording polish hook available; decisions remain rule-based. -->")
    return "\n".join(lines)
