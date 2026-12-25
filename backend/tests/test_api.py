"""API tests. Skipped automatically when fastapi is not installed,
so the stdlib Day 1 suite still passes anywhere."""
import unittest

try:
    from fastapi.testclient import TestClient
    from backend.api import app
    client = TestClient(app)
    HAS_FASTAPI = True
except Exception:
    HAS_FASTAPI = False


@unittest.skipUnless(HAS_FASTAPI, "fastapi not installed")
class TestApi(unittest.TestCase):
    def test_health(self):
        r = client.get("/health")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["schemes_loaded"], 27)

    def test_schemes_filters(self):
        self.assertEqual(client.get("/schemes").json()["count"], 27)
        self.assertEqual(client.get("/schemes", params={"state": "TN"}).json()["count"], 3)
        self.assertEqual(client.get("/schemes", params={"level": "central"}).json()["count"], 12)
        sc = client.get("/schemes", params={"category": "SC"}).json()
        self.assertGreater(sc["count"], 0)
        self.assertEqual(client.get("/schemes", params={"state": "XX"}).status_code, 422)

    def test_scheme_by_id(self):
        r = client.get("/schemes/tn-pudhumai-penn")
        self.assertEqual(r.status_code, 200)
        self.assertIn("tn.gov.in", r.json()["official_apply_url"])
        self.assertEqual(client.get("/schemes/nope").status_code, 404)

    def test_research_pipeline(self):
        r = client.post("/research", json={
            "state": "AP", "education_level": "undergraduate", "category": "OBC",
            "family_income_inr": 180000, "gender": "female",
            "minority": False, "disability": False})
        self.assertEqual(r.status_code, 200)
        body = r.json()
        self.assertEqual(sum(body["counts"].values()), 27)
        self.assertGreaterEqual(body["counts"]["eligible"], 1)
        self.assertTrue(body["document_checklist"])
        self.assertIn("AURA Scholarship Report", body["report_markdown"])
        for item in body["eligible"]:
            self.assertTrue(item["scheme"]["source_url"])
            self.assertIn("critic_flags", item)
            self.assertFalse(any("deadline not recorded" in f
                                 for f in item["critic_flags"]))
        # Day 3: grouped verification, existing fields unchanged
        self.assertEqual(body["verification"]["deadline_not_recorded"]["count"], 27)
        self.assertEqual(body["report_markdown"].count("Deadlines: verify"), 1)
        self.assertIn("## Summary", body["report_markdown"])

    def test_research_validation(self):
        self.assertEqual(client.post("/research", json={"state": "XX"}).status_code, 422)
        self.assertEqual(client.post("/research", json={"family_income_inr": -5}).status_code, 422)

    def test_tools_registry(self):
        r = client.get("/tools")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["count"], 5)


if __name__ == "__main__":
    unittest.main()
