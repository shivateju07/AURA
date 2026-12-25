import unittest
from datetime import date
from backend.data_loader import load_schemes
from backend.eligibility import check_scheme, ELIGIBLE, POSSIBLY, NOT_ELIGIBLE
from backend.agents import critic
from backend.mcp_tools import REGISTRY
from backend.mcp_tools.scheme_search import scheme_search
from backend.mcp_tools.document_checklist import document_checklist
from backend.mcp_tools.official_source_fetch import official_source_fetch
from backend.pipeline import run_aura, SAMPLE_PROFILE

SCHEMES = load_schemes()
BY_ID = {s["id"]: s for s in SCHEMES}

class TestDataset(unittest.TestCase):
    def test_at_least_24_and_all_states(self):
        self.assertGreaterEqual(len(SCHEMES), 24)
        states = {s["state"] for s in SCHEMES}
        for st in ("AP", "TG", "KA", "KL", "TN"):
            self.assertIn(st, states)
        self.assertTrue(any(s["level"] == "central" for s in SCHEMES))
    def test_official_sources_and_verified(self):
        for s in SCHEMES:
            self.assertTrue(critic.is_official(s["source_url"]), s["id"])
            self.assertGreaterEqual(s["last_verified"], "2026-12-23")

class TestEligibility(unittest.TestCase):
    def test_eligible(self):
        r = check_scheme(BY_ID["nsp-post-matric-sc"],
            {"state": "AP", "education_level": "undergraduate", "category": "SC", "family_income_inr": 200000})
        self.assertEqual(r["status"], ELIGIBLE)
    def test_income_over_cap(self):
        r = check_scheme(BY_ID["nsp-post-matric-sc"],
            {"education_level": "undergraduate", "category": "SC", "family_income_inr": 900000})
        self.assertEqual(r["status"], NOT_ELIGIBLE)
        self.assertTrue(r["failures"])
    def test_missing_info_is_possibly(self):
        r = check_scheme(BY_ID["nsp-post-matric-sc"], {"education_level": "undergraduate"})
        self.assertEqual(r["status"], POSSIBLY)
        self.assertTrue(r["unknowns"])
    def test_wrong_state(self):
        r = check_scheme(BY_ID["tg-epass-post-matric"],
            {"state": "AP", "education_level": "undergraduate", "category": "OBC"})
        self.assertEqual(r["status"], NOT_ELIGIBLE)
    def test_gender_restriction(self):
        r = check_scheme(BY_ID["aicte-pragati"],
            {"education_level": "undergraduate", "gender": "male", "family_income_inr": 100000})
        self.assertEqual(r["status"], NOT_ELIGIBLE)

class TestCriticAndTools(unittest.TestCase):
    def test_expired_deadline_flag(self):
        fake = dict(BY_ID["nsp-post-matric-sc"], deadline="2020-01-01")
        item = {"scheme": fake, "result": {"status": ELIGIBLE, "unknowns": []}}
        flagged = critic.critique([item], today=date(2026, 12, 23))[0]
        self.assertTrue(any("passed" in f for f in flagged["critic_flags"]))
    def test_registry(self):
        self.assertEqual(set(REGISTRY), {"scheme_search", "eligibility_check", "document_checklist",
                                         "deadline_tracker", "official_source_fetch"})
    def test_search_and_checklist(self):
        ap = scheme_search(state="AP")
        self.assertTrue(all(s["state"] in (None, "AP") for s in ap))
        docs = document_checklist(["nsp-post-matric-sc"])
        self.assertTrue(any(d["document"] == "Aadhaar card" for d in docs))
    def test_fetch_guard(self):
        with self.assertRaises(ValueError):
            official_source_fetch("https://example.com/")

class TestPipeline(unittest.TestCase):
    def test_end_to_end(self):
        result = run_aura(SAMPLE_PROFILE)
        self.assertEqual(len(result["results"]), len(SCHEMES))
        self.assertIn("# AURA Scholarship Report", result["report_markdown"])
        self.assertIn("scholarships.gov.in", result["report_markdown"])
        eligible_ids = [i["scheme"]["id"] for i in result["results"] if i["result"]["status"] == ELIGIBLE]
        self.assertIn("aicte-pragati", eligible_ids)

if __name__ == "__main__":
    unittest.main()

class TestDay3ReportPolish(unittest.TestCase):
    def setUp(self):
        self.result = run_aura(SAMPLE_PROFILE)
        self.report = self.result["report_markdown"]

    def test_identical_deadline_flag_appears_once(self):
        self.assertEqual(self.report.count("Deadlines: verify current cycle"), 1)
        self.assertNotIn("deadline not recorded - verify", self.report)
        for item in self.result["results"]:
            self.assertFalse(any("deadline not recorded" in f
                                 for f in item["critic_flags"]))

    def test_grouped_verification_counts_all_missing_deadlines(self):
        missing = [s for s in SCHEMES if not s.get("deadline")]
        grouped = self.result["verification"]["deadline_not_recorded"]
        self.assertEqual(grouped["count"], len(missing))
        self.assertEqual(set(grouped["scheme_ids"]), {s["id"] for s in missing})

    def test_summary_counts_match_results(self):
        counts = {}
        for i in self.result["results"]:
            counts[i["result"]["status"]] = counts.get(i["result"]["status"], 0) + 1
        self.assertIn(f"- Eligible: {counts.get(ELIGIBLE, 0)}", self.report)
        self.assertIn(f"- Possibly eligible: {counts.get(POSSIBLY, 0)}", self.report)
        self.assertIn(f"- Not eligible: {counts.get(NOT_ELIGIBLE, 0)}", self.report)
        docs = {d for i in self.result["results"]
                if i["result"]["status"] in (ELIGIBLE, POSSIBLY)
                for d in i["scheme"]["documents"]}
        self.assertIn(f"- Combined documents to prepare: {len(docs)}", self.report)

    def test_next_step_per_eligible_scheme(self):
        eligible = [i for i in self.result["results"]
                    if i["result"]["status"] == ELIGIBLE]
        self.assertEqual(self.report.count("- Next step:"), len(eligible))
        for i in eligible:
            self.assertIn(i["scheme"]["official_apply_url"], self.report)
        self.assertIn("never submits for you", self.report)

    def test_no_deadline_invented(self):
        # Dataset deadlines stay null/unknown; report must not fabricate a date.
        for s in SCHEMES:
            self.assertFalse(s.get("deadline"), s["id"])
        import re
        self.assertIsNone(re.search(r"[Dd]eadline:?\s*\d{4}-\d{2}-\d{2}", self.report))

    def test_exceptional_flags_still_per_scheme(self):
        fake = dict(BY_ID["nsp-post-matric-sc"],
                    source_url="https://example.com/scheme", deadline="2020-01-01")
        item = {"scheme": fake, "result": {"status": ELIGIBLE, "unknowns": ["income"]}}
        flagged = critic.critique([item], today=date(2026, 12, 25))[0]
        flags = " ".join(flagged["critic_flags"])
        self.assertIn("not an official government domain", flags)
        self.assertIn("has passed", flags)
        self.assertIn("eligible despite unknown", flags)
        grouped = critic.grouped_verification([flagged])
        self.assertEqual(grouped["deadline_not_recorded"]["count"], 0)
        self.assertEqual(len(grouped["exceptional_flags"]), len(flagged["critic_flags"]))
