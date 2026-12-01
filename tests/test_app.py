import unittest

from app import app


class ProfileCardGeneratorTests(unittest.TestCase):
    def setUp(self):
        app.config["TESTING"] = True
        self.client = app.test_client()

    def test_get_index_renders_form(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        self.assertIn("User Profile Card Generator", html)
        self.assertIn('id="profile-form"', html)
        self.assertIn("Janakiraman E", html)
        self.assertIn("mailto:jaganjk1018@gmail.com", html)

    def test_post_api_profile_card_json_success(self):
        payload = {
            "name": "  Ada   Lovelace  ",
            "role": "Mathematician",
            "location": "London, UK",
            "bio": "First computer programmer.\n\nLoves analytical engines.",
            "image_url": "https://example.com/ada.png",
            "theme": "emerald",
        }
        response = self.client.post("/api/profile-card", json=payload)
        self.assertEqual(response.status_code, 200)

        data = response.get_json()
        self.assertTrue(data["ok"])
        card = data["card"]
        self.assertTrue(card["id"].startswith("PRF-"))
        self.assertEqual(card["name"], "Ada Lovelace")
        self.assertEqual(card["handle"], "@ada-lovelace")
        self.assertEqual(card["initials"], "AL")
        self.assertEqual(card["role"], "Mathematician")
        self.assertEqual(card["location"], "London, UK")
        self.assertEqual(card["bio"], "First computer programmer.\n\nLoves analytical engines.")
        self.assertEqual(card["theme"], "emerald")
        self.assertEqual(card["stats"]["bio_words"], 6)
        self.assertEqual(card["stats"]["bio_characters"], len(card["bio"]))

    def test_post_api_profile_card_validation_errors(self):
        response = self.client.post(
            "/api/profile-card",
            json={
                "name": "   ",
                "bio": "",
                "image_url": "ftp://example.com/avatar.png",
            },
        )
        self.assertEqual(response.status_code, 422)
        data = response.get_json()
        self.assertFalse(data["ok"])
        self.assertIn("name", data["errors"])
        self.assertIn("bio", data["errors"])
        self.assertIn("image_url", data["errors"])

    def test_post_api_profile_card_rejects_non_object_json(self):
        response = self.client.post(
            "/api/profile-card",
            data="[1, 2, 3]",
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertFalse(data["ok"])
        self.assertIn("form", data["errors"])

    def test_post_api_unknown_theme_falls_back_to_indigo(self):
        response = self.client.post(
            "/api/profile-card",
            json={
                "name": "Grace Hopper",
                "bio": "Compiler pioneer.",
                "image_url": "https://example.com/grace.jpg",
                "theme": "nonexistent",
            },
        )
        self.assertEqual(response.status_code, 200)
        card = response.get_json()["card"]
        self.assertEqual(card["theme"], "indigo")
        self.assertEqual(card["role"], "Community Member")

    def test_standard_form_post_fallback(self):
        response = self.client.post(
            "/",
            data={
                "name": "Alan Turing",
                "role": "Computer Scientist",
                "location": "Manchester",
                "bio": "Explored computability and formal logic.",
                "image_url": "https://example.com/alan.png",
                "theme": "slate",
            },
        )
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        self.assertIn("Alan Turing", html)
        self.assertIn("@alan-turing", html)
        self.assertIn("Computer Scientist", html)


if __name__ == "__main__":
    unittest.main()

