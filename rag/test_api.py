import io
import unittest

from fastapi.testclient import TestClient

from main import app


class NovaShopAPITests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health_endpoint(self):
        res = self.client.get("/health")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "healthy")
        self.assertEqual(data["database"], "sqlite")
        self.assertGreaterEqual(data["product_count"], 113)

    def test_list_and_filter_products(self):
        res = self.client.get("/products?category=Electronics&max_price=250")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertGreater(data["count"], 0)
        for p in data["products"]:
            self.assertEqual(p["category"], "Electronics")
            self.assertLessEqual(p["price"], 250.0)

    def test_get_single_product_and_404(self):
        res = self.client.get("/products/1")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["product"]["id"], 1)

        res_404 = self.client.get("/products/999999")
        self.assertEqual(res_404.status_code, 404)

    def test_product_crud_lifecycle(self):
        create_payload = {
            "name": "Test Studio Microphone",
            "brand": "SoundLab",
            "category": "Electronics",
            "price": 119.5,
            "description": "Cardioid USB-C condenser microphone for podcasting and calls.",
            "features": ["USB-C", "Zero-Latency Monitoring"],
            "specifications": {"Pattern": "Cardioid"},
            "stockCount": 14,
        }
        created_res = self.client.post("/products", json=create_payload)
        self.assertEqual(created_res.status_code, 201)
        created = created_res.json()["product"]
        pid = created["id"]
        self.assertEqual(created["name"], "Test Studio Microphone")

        upd_res = self.client.put(f"/products/{pid}", json={"price": 99.0, "stockCount": 8})
        self.assertEqual(upd_res.status_code, 200)
        self.assertEqual(upd_res.json()["product"]["price"], 99.0)
        self.assertEqual(upd_res.json()["product"]["stockCount"], 8)

        del_res = self.client.delete(f"/products/{pid}")
        self.assertEqual(del_res.status_code, 200)
        self.assertTrue(del_res.json()["deleted"])

    def test_chat_endpoint_budget_query(self):
        res = self.client.post(
            "/chat",
            json={"message": "Show me wireless headphones under $250"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data["response"])
        self.assertGreater(len(data["products"]), 0)
        for p in data["products"]:
            self.assertLessEqual(p["price"], 250.0)

    def test_recommendations_and_compare(self):
        rec_res = self.client.post(
            "/recommendations",
            json={"viewed_ids": [1, 2], "wishlist_ids": [16], "cart_ids": [], "purchased_ids": []},
        )
        self.assertEqual(rec_res.status_code, 200)
        self.assertEqual(rec_res.json()["strategy"], "personalized")
        self.assertGreater(len(rec_res.json()["products"]), 0)

        cmp_res = self.client.post(
            "/compare",
            json={"product_ids": [1, 16], "use_case": "music and travel"},
        )
        self.assertEqual(cmp_res.status_code, 200)
        self.assertTrue(cmp_res.json()["groundedInCatalog"])
        self.assertEqual(len(cmp_res.json()["items"]), 2)

    def test_review_summary_and_description_generator(self):
        low_res = self.client.post(
            "/review-summary",
            json={"product_id": 1, "reviews": [{"author": "A", "rating": 5, "comment": "Nice"}]},
        )
        self.assertEqual(low_res.status_code, 200)
        self.assertFalse(low_res.json()["sufficientData"])

        ok_res = self.client.post(
            "/review-summary",
            json={
                "product_id": 1,
                "reviews": [
                    {"author": "A", "rating": 5, "comment": "Amazing sound quality and battery"},
                    {"author": "B", "rating": 4, "comment": "Great comfort and value"},
                ],
            },
        )
        self.assertEqual(ok_res.status_code, 200)
        self.assertTrue(ok_res.json()["sufficientData"])
        self.assertTrue(ok_res.json()["isAiGenerated"])

        desc_res = self.client.post(
            "/generate-description",
            json={
                "name": "AeroDesk Lamp",
                "category": "Home & Garden",
                "brand": "Luma",
                "features": ["Dimmable LED", "USB-C Port"],
            },
        )
        self.assertEqual(desc_res.status_code, 200)
        self.assertIn("AeroDesk Lamp", desc_res.json()["description"])

    def test_visual_search_validation(self):
        fake_png = io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"\x00" * 64)
        res = self.client.post(
            "/visual-search",
            files={"file": ("sample.png", fake_png, "image/png")},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["status"], "embedding_model_not_configured")

        bad_res = self.client.post(
            "/visual-search",
            files={"file": ("notes.txt", io.BytesIO(b"hello"), "text/plain")},
        )
        self.assertEqual(bad_res.status_code, 400)


if __name__ == "__main__":
    unittest.main()
