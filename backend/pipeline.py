"""AURA pipeline: planner -> researcher -> critic -> writer."""
from .agents import planner, researcher, critic, writer
def run_aura(profile: dict, schemes=None) -> dict:
    plan = planner.plan(profile)
    evaluated = researcher.research(profile, schemes=schemes)
    critiqued = critic.critique(evaluated)
    verification = critic.grouped_verification(critiqued)
    report = writer.write_report(profile, critiqued, plan, verification=verification)
    return {"plan": plan, "results": critiqued, "verification": verification,
            "report_markdown": report}
SAMPLE_PROFILE = {"state": "AP", "education_level": "undergraduate", "category": "OBC",
                  "family_income_inr": 180000, "gender": "female", "minority": False, "disability": False}
if __name__ == "__main__":
    result = run_aura(SAMPLE_PROFILE)
    counts = {}
    for item in result["results"]:
        counts[item["result"]["status"]] = counts.get(item["result"]["status"], 0) + 1
    print("Sample profile:", SAMPLE_PROFILE)
    print("Status counts:", counts)
    print()
    print(result["report_markdown"][:4000])
