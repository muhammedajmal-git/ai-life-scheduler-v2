from unittest.mock import patch

from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


@override_settings(SECURE_SSL_REDIRECT=False)
class AuthProductionSecurityTests(APITestCase):

    def setUp(self):
        cache.clear()
        self.user_password = "StrongTestPassword123!"
        self.user = User.objects.create_user(
            email="testuser@example.com",
            username="testuser",
            first_name="Test",
            last_name="User",
            password=self.user_password,
        )

    def tearDown(self):
        cache.clear()

    def test_signup_login_and_me_profile_isolation(self):
        signup_res = self.client.post(
            reverse("signup"),
            {
                "first_name": "New",
                "last_name": "Member",
                "username": "newmember",
                "email": "newmember@example.com",
                "phone": "1234567890",
                "password": "ValidPassword123!",
                "confirm_password": "ValidPassword123!",
            },
            format="json",
        )
        self.assertEqual(signup_res.status_code, status.HTTP_201_CREATED)

        unauth_me = self.client.get(reverse("me"))
        self.assertEqual(unauth_me.status_code, status.HTTP_401_UNAUTHORIZED)

        login_res = self.client.post(
            reverse("secure-login"),
            {"email": "newmember@example.com", "password": "ValidPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", login_res.data)
        self.assertIn("refresh_token", login_res.cookies)
        self.assertTrue(login_res.cookies["refresh_token"]["httponly"])

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login_res.data['access']}")
        me_res = self.client.get(reverse("me"))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["email"], "newmember@example.com")

    def test_refresh_token_rotation_and_blacklist_replay_rejection(self):
        login_res = self.client.post(
            reverse("secure-login"),
            {"email": self.user.email, "password": self.user_password},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        first_refresh = login_res.cookies["refresh_token"].value

        self.client.cookies["refresh_token"] = first_refresh
        refresh_res = self.client.post(reverse("secure-refresh"))
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_res.data)
        rotated_refresh = refresh_res.cookies["refresh_token"].value
        self.assertNotEqual(rotated_refresh, first_refresh)

        # Replay of rotated/blacklisted token must fail
        self.client.cookies["refresh_token"] = first_refresh
        replay_res = self.client.post(reverse("secure-refresh"))
        self.assertEqual(replay_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_rejected_for_soft_deleted_user(self):
        login_res = self.client.post(
            reverse("secure-login"),
            {"email": self.user.email, "password": self.user_password},
            format="json",
        )
        refresh_cookie = login_res.cookies["refresh_token"].value

        self.user.is_deleted = True
        self.user.is_active = False
        self.user.save()

        self.client.cookies["refresh_token"] = refresh_cookie
        res = self.client.post(reverse("secure-refresh"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    @override_settings(GOOGLE_CLIENT_ID="")
    def test_google_auth_fails_closed_when_client_id_missing(self):
        res = self.client.post(
            reverse("google-auth"),
            {"credential": "fake-id-token"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    @override_settings(GOOGLE_CLIENT_ID="test-client-id.apps.googleusercontent.com")
    @patch("accounts.api.v1.view.google_id_token.verify_oauth2_token")
    def test_google_auth_verifies_email_and_audience(self, mock_verify):
        mock_verify.return_value = {
            "aud": "test-client-id.apps.googleusercontent.com",
            "email": "googleuser@example.com",
            "email_verified": False,
        }
        unverified_res = self.client.post(
            reverse("google-auth"),
            {"credential": "fake-id-token"},
            format="json",
        )
        self.assertEqual(unverified_res.status_code, status.HTTP_400_BAD_REQUEST)

        mock_verify.return_value = {
            "aud": "test-client-id.apps.googleusercontent.com",
            "email": "googleuser@example.com",
            "email_verified": True,
            "given_name": "Google",
            "family_name": "User",
        }
        ok_res = self.client.post(
            reverse("google-auth"),
            {"credential": "fake-id-token"},
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", ok_res.data)
        self.assertIn("refresh_token", ok_res.cookies)

        created = User.objects.get(email="googleuser@example.com")
        self.assertFalse(created.has_usable_password())

    def test_delete_account_requires_valid_password_and_blacklists_tokens(self):
        login_res = self.client.post(
            reverse("secure-login"),
            {"email": self.user.email, "password": self.user_password},
            format="json",
        )
        access = login_res.data["access"]
        refresh_cookie = login_res.cookies["refresh_token"].value
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        empty_res = self.client.post(reverse("delete-account"), {}, format="json")
        self.assertEqual(empty_res.status_code, status.HTTP_400_BAD_REQUEST)

        wrong_res = self.client.post(
            reverse("delete-account"),
            {"password": "WrongPassword999"},
            format="json",
        )
        self.assertEqual(wrong_res.status_code, status.HTTP_400_BAD_REQUEST)

        self.user.refresh_from_db()
        self.assertTrue(self.user.is_active)

        delete_res = self.client.post(
            reverse("delete-account"),
            {"password": self.user_password},
            format="json",
        )
        self.assertEqual(delete_res.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.assertFalse(self.user.is_active)
        self.assertTrue(self.user.is_deleted)

        self.client.credentials()
        self.client.cookies["refresh_token"] = refresh_cookie
        refresh_after = self.client.post(reverse("secure-refresh"))
        self.assertEqual(refresh_after.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_delete_account_for_oauth_user_requires_confirmation(self):
        oauth_user = User.objects.create_user(
            email="oauth@example.com",
            username="oauthuser",
            first_name="OAuth",
            last_name="User",
            password=None,
        )
        self.client.force_authenticate(user=oauth_user)

        missing_confirm = self.client.post(reverse("delete-account"), {}, format="json")
        self.assertEqual(missing_confirm.status_code, status.HTTP_400_BAD_REQUEST)

        confirmed = self.client.post(
            reverse("delete-account"),
            {"confirm": True},
            format="json",
        )
        self.assertEqual(confirmed.status_code, status.HTTP_200_OK)
        oauth_user.refresh_from_db()
        self.assertTrue(oauth_user.is_deleted)
