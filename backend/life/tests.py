import json
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from life.ai_service import generate_structured_life_plan, get_gemini_response
from life.models import DailyStreak, Goal, Habit, LifeProfile, Task


@override_settings(SECURE_SSL_REDIRECT=False)
class LifeModuleTests(APITestCase):

    def setUp(self):
        cache.clear()
        self.user_a = User.objects.create_user(
            email="usera@example.com",
            username="usera",
            first_name="User",
            last_name="A",
            password="PasswordA123!",
        )
        self.user_b = User.objects.create_user(
            email="userb@example.com",
            username="userb",
            first_name="User",
            last_name="B",
            password="PasswordB123!",
        )
        self.profile_a = LifeProfile.objects.create(
            user=self.user_a,
            main_goal="Launch Production SaaS",
            occupation="Software Engineer",
            ai_mode="balanced",
        )

    def tearDown(self):
        cache.clear()

    def test_goal_and_task_user_isolation(self):
        goal_a = Goal.objects.create(user=self.user_a, title="User A Goal")
        self.client.force_authenticate(user=self.user_b)

        list_res = self.client.get(reverse("goal-list-create"))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 0)

        detail_res = self.client.get(reverse("goal-detail", args=[goal_a.id]))
        self.assertEqual(detail_res.status_code, status.HTTP_404_NOT_FOUND)

        cross_task_res = self.client.post(
            reverse("task-list-create"),
            {
                "title": "Hijacked Task",
                "task_date": str(timezone.localdate()),
                "goal": goal_a.id,
            },
            format="json",
        )
        self.assertEqual(cross_task_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_task_completion_updates_daily_streak(self):
        task = Task.objects.create(
            user=self.user_a,
            title="Ship audit fixes",
            task_date=timezone.localdate(),
        )
        self.client.force_authenticate(user=self.user_a)

        res = self.client.patch(reverse("task-complete", args=[task.id]))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["is_completed"])

        streak = DailyStreak.objects.get(user=self.user_a)
        self.assertEqual(streak.current_streak, 1)

    @override_settings(GEMINI_API_KEY="")
    def test_gemini_fallback_when_unconfigured(self):
        text = get_gemini_response("Plan my day")
        self.assertIn("Priority Time-Block", text)

        plan = generate_structured_life_plan(self.profile_a)
        self.assertIn("goals", plan)
        self.assertIn("tasks", plan)
        self.assertGreaterEqual(len(plan["goals"]), 1)

    @override_settings(GEMINI_API_KEY="AIzaFakeTestKeyForMockedUnitTestsOnly")
    @patch("life.ai_service.time.sleep", return_value=None)
    @patch("google.genai.Client")
    def test_gemini_transient_503_retry_recovers_cleanly(self, mock_client_cls, _mock_sleep):
        mock_client = MagicMock()
        mock_client.models.generate_content.side_effect = [
            Exception("503 Service Unavailable"),
            SimpleNamespace(text="Retry succeeded response"),
        ]
        mock_client_cls.return_value = mock_client

        reply = get_gemini_response("Suggest focus blocks")
        self.assertEqual(reply, "Retry succeeded response")
        self.assertEqual(mock_client.models.generate_content.call_count, 2)

    @override_settings(GEMINI_API_KEY="AIzaFakeTestKeyForMockedUnitTestsOnly")
    @patch("life.ai_service._generate_gemini_content")
    def test_ai_plan_generate_and_approve_flow(self, mock_generate):
        plan_payload = {
            "explanation": "Tailored plan",
            "goals": [
                {
                    "title": "Launch SaaS Cleanly",
                    "description": "Ship backend",
                    "category": "Career",
                    "priority": "high",
                    "target_days": 14,
                }
            ],
            "tasks": [
                {
                    "title": "Verify Django checks",
                    "description": "Run test suite",
                    "day_offset": 0,
                    "start_time": "09:00:00",
                    "end_time": "10:00:00",
                    "priority": "high",
                    "related_goal_title": "Launch SaaS Cleanly",
                }
            ],
            "habits": [
                {
                    "title": "Daily Audit",
                    "description": "Review logs",
                    "frequency": "daily",
                    "target_days": 7,
                }
            ],
            "time_blocks": [],
            "recommendations": {"water_intake_goal": 9, "sleep_hours_target": 8.0},
        }
        mock_generate.return_value = json.dumps(plan_payload)
        self.client.force_authenticate(user=self.user_a)

        gen_res = self.client.post(reverse("ai-generate-plan"))
        self.assertEqual(gen_res.status_code, status.HTTP_200_OK)
        plan_id = gen_res.data["plan_id"]

        approve_res = self.client.post(
            reverse("ai-approve-plan"),
            {"plan_id": plan_id},
            format="json",
        )
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.assertTrue(Goal.objects.filter(user=self.user_a, title="Launch SaaS Cleanly").exists())
        self.assertTrue(Task.objects.filter(user=self.user_a, title="Verify Django checks").exists())
        self.assertTrue(Habit.objects.filter(user=self.user_a, title="Daily Audit").exists())
