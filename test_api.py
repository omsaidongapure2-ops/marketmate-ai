import os
import tempfile
import unittest
from pathlib import Path

_bootstrap_database = tempfile.TemporaryDirectory()
os.environ["DATABASE_PATH"] = str(Path(_bootstrap_database.name) / "bootstrap.sqlite3")
os.environ.pop("GEMINI_API_KEY", None)

from backend import database
from backend.app import app


class MarketMateApiTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        database.DATABASE_PATH = Path(self.temp_dir.name) / "test.sqlite3"
        database.init_db()
        app.config.update(TESTING=True, SECRET_KEY="test-secret")
        self.client = app.test_client()

    def tearDown(self):
        self.temp_dir.cleanup()

    def register(self, email="owner@example.com"):
        return self.client.post("/api/auth/register", json={
            "name": "Avery Owner", "email": email, "password": "a-strong-password"
        })

    def test_registration_login_and_validation(self):
        invalid = self.client.post("/api/auth/register", json={
            "name": "Avery", "email": "not-an-email", "password": "short"
        })
        self.assertEqual(invalid.status_code, 400)
        created = self.register()
        self.assertEqual(created.status_code, 201)
        self.assertEqual(self.client.get("/api/auth/me").json["user"]["email"], "owner@example.com")
        duplicate = self.register()
        self.assertEqual(duplicate.status_code, 409)
        self.client.post("/api/auth/logout")
        rejected = self.client.post("/api/auth/login", json={
            "email": "owner@example.com", "password": "incorrect-password"
        })
        self.assertEqual(rejected.status_code, 401)
        accepted = self.client.post("/api/auth/login", json={
            "email": "OWNER@example.com", "password": "a-strong-password"
        })
        self.assertEqual(accepted.status_code, 200)

    def test_business_product_campaign_and_generated_content(self):
        self.register()
        profile = self.client.put("/api/business", json={
            "name": "Sunday Bloom", "category": "Local retail", "location": "Pune",
            "contact": "hello@example.com", "description": "Small-batch flowers",
            "audience": "Thoughtful local gifters"
        })
        self.assertEqual(profile.status_code, 200)
        product = self.client.post("/api/products", json={
            "name": "Weekend bouquet", "description": "A seasonal bunch", "price": 799
        })
        self.assertEqual(product.status_code, 201)
        generated = self.client.post("/api/ai/content", json={
            "product": "Weekend bouquet", "description": "Seasonal locally grown blooms",
            "audience": "Local gifters", "platform": "Instagram", "tone": "Friendly"
        })
        self.assertEqual(generated.status_code, 200)
        self.assertTrue(generated.json["demo"])
        self.assertTrue(generated.json["content"]["caption"])
        plan = self.client.post("/api/ai/campaign", json={
            "product": "Weekend bouquet", "category": "Local retail",
            "audience": "Local gifters", "objective": "Grow local awareness", "budget": 2500
        })
        self.assertEqual(plan.status_code, 200)
        campaign = self.client.post("/api/campaigns", json={
            **plan.json["plan"], "product": "Weekend bouquet",
            "objective": "Grow local awareness", "budget": 2500
        })
        self.assertEqual(campaign.status_code, 201)
        self.assertEqual(self.client.get("/api/campaigns").json["campaigns"][0]["product"], "Weekend bouquet")
        self.assertTrue(self.client.get("/api/content").json["content"])
        analytics = self.client.get("/api/analytics").json
        self.assertTrue(analytics["simulated"])
        self.assertEqual(analytics["impressions"], 18920)
        self.assertTrue(self.client.get("/api/segments").json["demo"])
        self.assertTrue(self.client.get("/api/offers").json["demo"])
        self.assertTrue(self.client.get("/api/recommendations").json["demo"])
        self.assertIn("product_preferences", self.client.get("/api/segments").json["segments"][0])

    def test_rejects_non_finite_money_values(self):
        self.register()
        product = self.client.post("/api/products", json={"name": "Invalid product", "price": "Infinity"})
        campaign = self.client.post("/api/ai/campaign", json={
            "product": "Bread", "category": "Cafe", "audience": "Locals",
            "objective": "Awareness", "budget": "NaN"
        })
        self.assertEqual(product.status_code, 400)
        self.assertEqual(campaign.status_code, 400)

    def test_private_data_and_crud(self):
        self.register()
        product = self.client.post("/api/products", json={"name": "Tea", "price": 10}).json["product"]
        second = self.client.post("/api/auth/register", json={
            "name": "Another Owner", "email": "other@example.com", "password": "another-password"
        })
        self.assertEqual(second.status_code, 201)
        self.assertEqual(self.client.get("/api/products").json["products"], [])
        self.assertEqual(self.client.delete(f"/api/products/{product['id']}").status_code, 404)
        self.assertEqual(self.client.get("/api/segments").status_code, 200)

    def test_authentication_required_for_private_routes(self):
        self.assertEqual(self.client.get("/api/business").status_code, 401)
        self.assertEqual(self.client.get("/api/analytics").status_code, 401)

    def test_application_shell_and_static_assets(self):
        self.assertEqual(self.client.get("/api/health").json["status"], "ok")
        for path in ("/", "/static/src/app.js", "/static/src/styles.css", "/static/favicon.svg"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200)
            response.close()


if __name__ == "__main__":
    unittest.main()
