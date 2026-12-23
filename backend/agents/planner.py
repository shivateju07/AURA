"""Planner agent: profile -> research plan + missing questions."""
REQUIRED = {
    "state": "Which state are you domiciled in (AP/TG/KA/KL/TN)?",
    "education_level": "What is your current education level (class_11_12/diploma/undergraduate/postgraduate)?",
    "category": "What is your category (SC/ST/OBC/EBC/GENERAL)?",
    "family_income_inr": "What is your annual family income in INR?",
    "gender": "What is your gender?",
    "minority": "Do you belong to a notified minority community? (true/false)",
    "disability": "Do you have a disability certificate? (true/false)",
}
def plan(profile: dict) -> dict:
    missing = [q for k, q in REQUIRED.items() if profile.get(k) is None]
    steps = [
        "Search curated dataset for central (NSP) schemes",
        f"Search curated dataset for {profile.get('state') or 'state'} schemes",
        "Run deterministic eligibility rules on every scheme",
        "Critic: verify official source, last-verified date and deadlines",
        "Writer: ranked report with citations and document checklist",
    ]
    return {"profile": profile, "missing_questions": missing, "steps": steps}
