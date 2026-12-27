"""Day 5 evaluation scenarios: eligibility across states and categories.

These are regression evaluations over the curated 27-scheme dataset: exact
expected counts/eligible ids for representative profiles, plus invariants
that must hold for every profile (counts sum to the dataset, state schemes
never leak across states, official links only, determinism, and unknown
information never producing a confident "eligible").
"""
import unittest
from collections import Counter

from backend.data_loader import load_schemes
from backend.eligibility import ELIGIBLE, NOT_ELIGIBLE, POSSIBLY
from backend.pipeline import run_aura

SCHEMES = load_schemes()

SCENARIOS = [
    ("AP OBC female undergraduate, Rs 1.8L",
     {"state": "AP", "education_level": "undergraduate", "category": "OBC",
      "family_income_inr": 180000, "gender": "female",
      "minority": False, "disability": False},
     {ELIGIBLE: 3, POSSIBLY: 6, NOT_ELIGIBLE: 18},
     {"aicte-pragati", "ap-post-matric", "nsp-post-matric-obc-ebc-dnt"}),
    ("TN SC female undergraduate, Rs 1.5L",
     {"state": "TN", "education_level": "undergraduate", "category": "SC",
      "family_income_inr": 150000, "gender": "female",
      "minority": False, "disability": False},
     {ELIGIBLE: 3, POSSIBLY: 5, NOT_ELIGIBLE: 19},
     {"aicte-pragati", "nsp-post-matric-sc", "tn-post-matric-sc-st"}),
    ("KA ST male undergraduate, Rs 2L",
     {"state": "KA", "education_level": "undergraduate", "category": "ST",
      "family_income_inr": 200000, "gender": "male",
      "minority": False, "disability": False},
     {ELIGIBLE: 3, POSSIBLY: 4, NOT_ELIGIBLE: 20},
     {"ka-fee-concession", "ka-ssp-post-matric", "nsp-post-matric-st"}),
    ("TG SC female diploma, disability, Rs 1L",
     {"state": "TG", "education_level": "diploma", "category": "SC",
      "family_income_inr": 100000, "gender": "female",
      "minority": False, "disability": True},
     {ELIGIBLE: 5, POSSIBLY: 2, NOT_ELIGIBLE: 20},
     {"aicte-pragati", "aicte-saksham", "nsp-post-matric-sc",
      "tg-fee-reimbursement", "tg-epass-post-matric"}),
    ("KL GENERAL minority male postgraduate, Rs 3L",
     {"state": "KL", "education_level": "postgraduate", "category": "GENERAL",
      "family_income_inr": 300000, "gender": "male",
      "minority": True, "disability": False},
     {ELIGIBLE: 0, POSSIBLY: 3, NOT_ELIGIBLE: 24},
     set()),
]


class TestEvaluationScenarios(unittest.TestCase):
    def test_scenario_counts_and_eligible_ids(self):
        for name, profile, counts, eligible_ids in SCENARIOS:
            with self.subTest(scenario=name):
                result = run_aura(profile)
                actual = Counter(i["result"]["status"]
                                   for i in result["results"])
                for status, expected in counts.items():
                    self.assertEqual(actual.get(status, 0), expected, status)
                actual_ids = {i["scheme"]["id"] for i in result["results"]
                              if i["result"]["status"] == ELIGIBLE}
                self.assertEqual(actual_ids, eligible_ids)

    def test_every_state_and_category_covered(self):
        states = {p["state"] for _, p, _, _ in SCENARIOS}
        self.assertEqual(states, {"AP", "TG", "KA", "KL", "TN"})
        categories = {p["category"] for _, p, _, _ in SCENARIOS}
        self.assertTrue({"SC", "ST", "OBC", "GENERAL"} <= categories)


class TestEvaluationInvariants(unittest.TestCase):
    def test_counts_always_sum_to_dataset(self):
        for _, profile, _, _ in SCENARIOS:
            result = run_aura(profile)
            self.assertEqual(len(result["results"]), len(SCHEMES))

    def test_state_schemes_never_leak_across_states(self):
        for _, profile, _, _ in SCENARIOS:
            result = run_aura(profile)
            for item in result["results"]:
                scheme = item["scheme"]
                if scheme["level"] == "state" \
                        and scheme["state"] != profile["state"]:
                    self.assertEqual(item["result"]["status"], NOT_ELIGIBLE,
                                     scheme["id"])

    def test_eligible_always_has_reasons_and_official_link(self):
        for _, profile, _, _ in SCENARIOS:
            for item in run_aura(profile)["results"]:
                if item["result"]["status"] == ELIGIBLE:
                    self.assertTrue(item["result"]["reasons"])
                    self.assertFalse(item["result"]["unknowns"])
                    url = item["scheme"]["official_apply_url"]
                    self.assertTrue(url.startswith("https://"), url)

    def test_empty_profile_never_confidently_eligible(self):
        result = run_aura({})
        statuses = {i["result"]["status"] for i in result["results"]}
        self.assertEqual(statuses, {POSSIBLY})

    def test_higher_income_never_increases_eligible(self):
        base = dict(SCENARIOS[0][1])
        low = run_aura(base)
        high = run_aura({**base, "family_income_inr": 5_000_000})
        count = lambda r: sum(1 for i in r["results"]
                              if i["result"]["status"] == ELIGIBLE)
        self.assertLessEqual(count(high), count(low))

    def test_deterministic(self):
        profile = SCENARIOS[1][1]
        first = [i["result"]["status"] for i in run_aura(profile)["results"]]
        second = [i["result"]["status"] for i in run_aura(profile)["results"]]
        self.assertEqual(first, second)


if __name__ == "__main__":
    unittest.main()
