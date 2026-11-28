from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from django.db.models import Avg, Max, Sum, Q

from life.models import (
    LifeProfile,
    Goal,
    Task,
    DailyStreak,
    Notification,
    Habit,
    FocusSession,
    WaterLog,
    SleepLog,
    ExerciseLog,
    MeditationLog,
    AIChatMessage,
    AILifePlan,
)
from life.notification_service import generate_user_notifications
from django.utils import timezone
from datetime import timedelta, date

from .serializer import (
    BasicInformationSerializer,
    LifeProfileSerializer,
    TimeWorkSerializer,
    GoalsSerializer,
    HabitsSerializer,
    HealthSerializer,
    ProductivitySerializer,
    WellnessSerializer,
    PreferencesSerializer,
    AIPreferencesSerializer,
    AIChatSerializer,
    GoalSerializer,
    TaskSerializer,
    NotificationSerializer,
    HabitSerializer,
    FocusSessionSerializer,
    WaterLogSerializer,
    SleepLogSerializer,
    ExerciseLogSerializer,
    MeditationLogSerializer,
    AIChatMessageSerializer,
    AILifePlanSerializer,
)

from life.ai_service import get_gemini_response, generate_structured_life_plan


class LifeProfileView(generics.RetrieveUpdateAPIView):

    serializer_class = LifeProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile

class BasicInformationView(generics.UpdateAPIView):

    serializer_class = BasicInformationSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile
class TimeWorkView(generics.UpdateAPIView):

    serializer_class = TimeWorkSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )
        return profile

# =========================================================
# Step 3 — Goals
# =========================================================

class GoalsView(generics.UpdateAPIView):

    serializer_class = GoalsSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile


# =========================================================
# Step 4 — Habits
# =========================================================

class HabitsView(generics.UpdateAPIView):

    serializer_class = HabitsSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile


# =========================================================
# Step 5 — Health
# =========================================================

class HealthView(generics.UpdateAPIView):

    serializer_class = HealthSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile

# =========================================================
# Step 6 — Productivity
# =========================================================

class ProductivityView(generics.UpdateAPIView):

    serializer_class = ProductivitySerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile
# =========================================================
# Step 7 — Wellness
# =========================================================

class WellnessView(generics.UpdateAPIView):

    serializer_class = WellnessSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile

# =========================================================
# Step 8 — Preferences
# =========================================================

class PreferencesView(generics.UpdateAPIView):

    serializer_class = PreferencesSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile


# =========================================================
# Step 9 — AI Preferences
# =========================================================

class AIPreferencesView(generics.UpdateAPIView):

    serializer_class = AIPreferencesSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):

        profile, created = LifeProfile.objects.get_or_create(
            user=self.request.user
        )

        return profile
# =========================================================
# Profile Completion
# =========================================================

class ProfileCompletionView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        profile, created = LifeProfile.objects.get_or_create(
            user=request.user
        )

        return Response({
            "success": True,
            "completion_percentage": profile.get_completion_percentage(),
            "is_complete": profile.is_complete(),
        })


# =========================================================
# AI Chat & History
# =========================================================

class AIChatHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        messages = AIChatMessage.objects.filter(
            user=request.user
        ).order_by("created_at")[:100]
        serializer = AIChatMessageSerializer(messages, many=True)
        return Response({
            "success": True,
            "messages": serializer.data
        })

    def delete(self, request):
        AIChatMessage.objects.filter(user=request.user).delete()
        return Response({
            "success": True,
            "message": "Chat history cleared successfully."
        })


class AIChatView(APIView):

    permission_classes = [IsAuthenticated]
    throttle_scope = "ai"

    def post(self, request):

        serializer = AIChatSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.validated_data["message"].strip()

        profile, _ = LifeProfile.objects.get_or_create(user=request.user)

        # Save incoming user message
        AIChatMessage.objects.create(
            user=request.user,
            role="user",
            message=message
        )

        # Fetch recent conversation history
        recent_history = AIChatMessage.objects.filter(
            user=request.user
        ).order_by("-created_at")[:8]
        recent_history = list(reversed(recent_history))

        history_context = "\n".join([
            f"{'User' if m.role == 'user' else 'AI Assistant'}: {m.message}"
            for m in recent_history[:-1]
        ])

        # Build User Profile Context
        profile_context = f"""
Date of Birth: {profile.date_of_birth}
Occupation: {profile.occupation}
City: {profile.city}

Wake Up Time: {profile.wake_up_time}
Sleep Time: {profile.sleep_time}
Work Start Time: {profile.work_start_time}
Work End Time: {profile.work_end_time}
Work Hours: {profile.work_hours}

Main Goal: {profile.main_goal}
Secondary Goal: {profile.secondary_goal}
Daily Focus Hours: {profile.daily_focus_hours}

Good Habits: {profile.good_habits}
Bad Habits: {profile.bad_habits}

Exercise Type: {profile.exercise_type}
Exercise Duration: {profile.exercise_duration}

Diet Type: {profile.diet_type}
Water Intake Goal: {profile.water_intake_goal}
Sleep Hours Target: {profile.sleep_hours_target}

Study Hours: {profile.study_hours}
Screen Time Limit: {profile.screen_time_limit}
Break Interval: {profile.break_interval}

Stress Level: {profile.stress_level}
Meditation Time: {profile.meditation_time}

Preferred Work Time: {profile.preferred_work_time}
Weekend Plan: {profile.weekend_plan}

AI Mode: {profile.ai_mode}
Profile Completion: {profile.get_completion_percentage()}%
"""

        prompt = f"""
You are an expert AI Life Planning & Productivity Assistant.
Help the user with daily scheduling, habits, productivity, goals, and lifestyle balance.

USER LIFE PROFILE:
{profile_context}

RECENT CONVERSATION:
{history_context if history_context else 'None'}

USER MESSAGE:
{message}

GUIDELINES:
1. Base your recommendations on the user's declared schedule, goals, and AI mode ({profile.ai_mode}).
2. Be encouraging, concise, actionable, and structured with headings or bullet points.
3. Suggest practical routines that fit their wake-up and work window.
4. If they ask to create or plan something, give a clear suggestion and mention they can generate and approve a full plan in the Life Plan Generator tab.
"""

        try:
            ai_response = get_gemini_response(prompt)

            # Persist AI response
            AIChatMessage.objects.create(
                user=request.user,
                role="ai",
                message=ai_response
            )

            return Response({
                "success": True,
                "message": message,
                "response": ai_response
            })

        except Exception as e:
            print("AI Chat Error:", e)
            fallback = "I encountered a temporary connection issue. Please check your schedule and try again in a moment."
            AIChatMessage.objects.create(
                user=request.user,
                role="ai",
                message=fallback
            )
            return Response({
                "success": True,
                "message": message,
                "response": fallback
            })


# =========================================================
# Intelligent AI Life Plan Generator & Review
# =========================================================

class GenerateAILifePlanView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_scope = "ai"

    def post(self, request):
        profile, _ = LifeProfile.objects.get_or_create(user=request.user)

        plan_data = generate_structured_life_plan(profile)

        plan = AILifePlan.objects.create(
            user=request.user,
            plan_data=plan_data,
            status="pending",
            explanation=plan_data.get("explanation", "")
        )

        return Response({
            "success": True,
            "message": "Personalized life plan generated successfully.",
            "plan_id": plan.id,
            "plan": plan_data
        })


class CurrentAILifePlanView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        plan = AILifePlan.objects.filter(user=request.user).first()
        if not plan:
            return Response({
                "success": True,
                "has_plan": False,
                "plan": None
            })

        return Response({
            "success": True,
            "has_plan": True,
            "plan_id": plan.id,
            "status": plan.status,
            "created_at": plan.created_at,
            "plan": plan.plan_data
        })


class ApproveAILifePlanView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        plan_id = request.data.get("plan_id")
        plan_data = request.data.get("plan")

        if plan_id:
            db_plan = AILifePlan.objects.filter(id=plan_id, user=request.user).first()
            if db_plan and not plan_data:
                plan_data = db_plan.plan_data
        else:
            db_plan = None

        if not plan_data or not isinstance(plan_data, dict):
            return Response(
                {"success": False, "message": "Invalid or missing plan data."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = request.user
        created_goals = []
        created_tasks = []
        created_habits = []
        today = date.today()

        with transaction.atomic():
            # 1. Goals
            goals_input = plan_data.get("goals", [])
            goal_map = {}

            for g in goals_input:
                title = g.get("title", "").strip()
                if not title:
                    continue

                existing_goal = Goal.objects.filter(user=user, title__iexact=title).first()
                if existing_goal:
                    goal_map[title.lower()] = existing_goal
                else:
                    target_days = int(g.get("target_days", 30))
                    target_date = today + timedelta(days=target_days)
                    new_goal = Goal.objects.create(
                        user=user,
                        title=title,
                        description=g.get("description", ""),
                        category=g.get("category", "General"),
                        priority=g.get("priority", "medium").lower() if g.get("priority", "").lower() in ["low", "medium", "high"] else "medium",
                        status="active",
                        target_date=target_date,
                        progress=0
                    )
                    goal_map[title.lower()] = new_goal
                    created_goals.append(new_goal)

            # 2. Tasks
            tasks_input = plan_data.get("tasks", [])
            for t in tasks_input:
                t_title = t.get("title", "").strip()
                if not t_title:
                    continue

                day_offset = int(t.get("day_offset", 0))
                task_date = today + timedelta(days=day_offset)

                # Avoid duplicate tasks on the exact same date
                if Task.objects.filter(user=user, title__iexact=t_title, task_date=task_date).exists():
                    continue

                rel_goal_title = (t.get("related_goal_title") or "").strip().lower()
                linked_goal = goal_map.get(rel_goal_title)

                priority = t.get("priority", "medium").lower()
                if priority not in ["low", "medium", "high"]:
                    priority = "medium"

                new_task = Task.objects.create(
                    user=user,
                    goal=linked_goal,
                    title=t_title,
                    description=t.get("description", ""),
                    task_date=task_date,
                    start_time=t.get("start_time") or None,
                    end_time=t.get("end_time") or None,
                    priority=priority,
                    is_completed=False
                )
                created_tasks.append(new_task)

            # 3. Habits
            habits_input = plan_data.get("habits", [])
            for h in habits_input:
                h_title = h.get("title", "").strip()
                if not h_title:
                    continue

                if Habit.objects.filter(user=user, title__iexact=h_title).exists():
                    continue

                target_days = int(h.get("target_days", 7))
                target_days = max(1, min(7, target_days))

                freq = h.get("frequency", "daily").lower()
                if freq not in ["daily", "weekly"]:
                    freq = "daily"

                new_habit = Habit.objects.create(
                    user=user,
                    title=h_title,
                    description=h.get("description", ""),
                    frequency=freq,
                    target_days=target_days,
                    is_active=True
                )
                created_habits.append(new_habit)

            # 4. Recommendations update
            recs = plan_data.get("recommendations", {})
            profile = LifeProfile.objects.filter(user=user).first()
            if profile and recs:
                if "water_intake_goal" in recs and recs["water_intake_goal"]:
                    profile.water_intake_goal = int(recs["water_intake_goal"])
                if "sleep_hours_target" in recs and recs["sleep_hours_target"]:
                    profile.sleep_hours_target = float(recs["sleep_hours_target"])
                profile.save()

            if db_plan:
                db_plan.status = "approved"
                db_plan.save(update_fields=["status", "updated_at"])

        return Response({
            "success": True,
            "message": "Life plan approved and successfully added to your system!",
            "summary": {
                "created_goals": len(created_goals),
                "created_tasks": len(created_tasks),
                "created_habits": len(created_habits),
            }
        })


# =========================================================
# Goal CRUD
# =========================================================

class GoalListCreateView(generics.ListCreateAPIView):

    serializer_class = GoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Goal.objects.filter(user=self.request.user)
        status_param = self.request.query_params.get("status")
        if status_param and status_param != "all":
            qs = qs.filter(status=status_param)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(category__icontains=search)
            )
        return qs.order_by("-created_at")

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )


class GoalDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = GoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Goal.objects.filter(
            user=self.request.user
        )

# =========================================================
# Task CRUD
# =========================================================

class TaskListCreateView(generics.ListCreateAPIView):

    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        today = timezone.localdate()
        qs = Task.objects.filter(
            user=self.request.user
        ).select_related(
            "goal"
        )

        filter_param = self.request.query_params.get("filter")
        if filter_param == "today":
            qs = qs.filter(task_date=today)
        elif filter_param == "upcoming":
            qs = qs.filter(task_date__gt=today)
        elif filter_param == "completed":
            qs = qs.filter(is_completed=True)
        elif filter_param == "pending":
            qs = qs.filter(is_completed=False)

        priority = self.request.query_params.get("priority")
        if priority and priority != "all":
            qs = qs.filter(priority=priority)

        task_date = self.request.query_params.get("date") or self.request.query_params.get("task_date")
        if task_date:
            qs = qs.filter(task_date=task_date)

        goal_id = self.request.query_params.get("goal")
        if goal_id:
            qs = qs.filter(goal_id=goal_id)

        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        return qs.order_by("task_date", "start_time", "-created_at")

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Task.objects.filter(
            user=self.request.user
        )



# =========================================================
# Dashboard Summary
# ========================================================

class DashboardSummaryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()

        goals = Goal.objects.filter(
            user=request.user
        )

        tasks = Task.objects.filter(
            user=request.user
        )

        today_tasks_qs = tasks.filter(
            task_date=today
        ).order_by("start_time", "created_at")

        upcoming_tasks_qs = tasks.filter(
            task_date__gt=today
        ).order_by("task_date", "start_time")[:5]

        total_goals = goals.count()

        active_goals = goals.filter(
            status="active"
        ).count()

        completed_goals = goals.filter(
            status="completed"
        ).count()

        total_tasks = tasks.count()

        completed_tasks = tasks.filter(
            is_completed=True
        ).count()

        pending_tasks = tasks.filter(
            is_completed=False
        ).count()

        today_total_tasks = today_tasks_qs.count()

        today_completed_tasks = today_tasks_qs.filter(
            is_completed=True
        ).count()

        today_pending_tasks = today_tasks_qs.filter(
            is_completed=False
        ).count()

        productivity_pct = (
            round((today_completed_tasks / today_total_tasks) * 100)
            if today_total_tasks > 0 else 0
        )

        goal_progress = goals.aggregate(
            average=Avg("progress")
        )["average"]

        if goal_progress is None:
            goal_progress = 0

        streak_obj = DailyStreak.objects.filter(user=request.user).first()
        streak = streak_obj.current_streak if streak_obj else 0

        water_logs = WaterLog.objects.filter(user=request.user, date=today)
        water_today = sum(w.amount for w in water_logs)

        today_tasks_data = TaskSerializer(today_tasks_qs, many=True).data
        upcoming_tasks_data = TaskSerializer(upcoming_tasks_qs, many=True).data
        active_goals_data = GoalSerializer(goals.filter(status="active")[:4], many=True).data

        recent_activities = []
        for t in today_tasks_qs.filter(is_completed=True)[:3]:
            recent_activities.append({
                "type": "task",
                "title": f"Completed task: {t.title}",
                "time": str(t.updated_at.strftime("%I:%M %p")) if t.updated_at else ""
            })
        if water_today > 0:
            recent_activities.append({
                "type": "water",
                "title": f"Logged {water_today} glasses of water today",
                "time": "Today"
            })

        return Response({

            "success": True,

            "date": today,

            # Direct flat properties for Dashboard.jsx
            "goals_count": active_goals,
            "tasks_count": today_total_tasks,
            "completed_tasks": today_completed_tasks,
            "pending_tasks": today_pending_tasks,
            "streak": streak,
            "water_today": water_today,
            "productivity_percentage": productivity_pct,
            "today_tasks": today_tasks_data,
            "upcoming_tasks": upcoming_tasks_data,
            "active_goals": active_goals_data,
            "recent_activities": recent_activities,

            # Nested objects for compatibility
            "goals": {
                "total": total_goals,
                "active": active_goals,
                "completed": completed_goals,
                "average_progress": round(goal_progress),
            },

            "tasks": {
                "total": total_tasks,
                "completed": completed_tasks,
                "pending": pending_tasks,
            },

            "today": {
                "total_tasks": today_total_tasks,
                "completed_tasks": today_completed_tasks,
                "pending_tasks": today_pending_tasks,
            }

        })






# =========================================================
# Task Complete / Uncomplete
# =========================================================





class TaskCompleteView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        task = Task.objects.filter(
            id=pk,
            user=request.user
        ).first()

        if not task:
            return Response(
                {
                    "success": False,
                    "message": "Task not found."
                },
                status=404
            )

        task.is_completed = not task.is_completed
        task.save(
            update_fields=[
                "is_completed",
                "updated_at"
            ]
        )

        # -----------------------------------------
        # Update streak when task is completed
        # -----------------------------------------

        if task.is_completed:

            today = timezone.localdate()

            streak, created = DailyStreak.objects.get_or_create(
                user=request.user
            )

            if streak.last_completed_date == today:
                pass

            elif (
                streak.last_completed_date == today - timedelta(days=1)
            ):

                streak.current_streak += 1

            else:

                streak.current_streak = 1

            if streak.current_streak > streak.longest_streak:
                streak.longest_streak = streak.current_streak

            streak.last_completed_date = today

            streak.save()

        return Response({

            "success": True,

            "task_id": task.id,

            "is_completed": task.is_completed,

            "message": (
                "Task completed."
                if task.is_completed
                else "Task marked as pending."
            )
        })




# =========================================================
# Streak
# =========================================================

class StreakView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        streak, created = DailyStreak.objects.get_or_create(
            user=request.user
        )

        return Response({

            "success": True,

            "current_streak": streak.current_streak,

            "longest_streak": streak.longest_streak,

            "last_completed_date": streak.last_completed_date,

        })


# =========================================================
# Notification CRUD
# =========================================================

class NotificationListCreateView(generics.ListCreateAPIView):

    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Notification.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )


class NotificationDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Notification.objects.filter(
            user=self.request.user
        )

# =========================================================
# Mark Notification as Read
# =========================================================

class NotificationReadView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        notification = Notification.objects.filter(
            id=pk,
            user=request.user
        ).first()

        if not notification:

            return Response(
                {
                    "success": False,
                    "message": "Notification not found."
                },
                status=404
            )

        notification.is_read = True

        notification.save(
            update_fields=[
                "is_read",
                "updated_at"
            ]
        )

        return Response({
            "success": True,
            "notification_id": notification.id,
            "is_read": notification.is_read,
            "message": "Notification marked as read."
        })

# =========================================================
# Habit CRUD
# =========================================================

class HabitListCreateView(generics.ListCreateAPIView):

    serializer_class = HabitSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Habit.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):

        serializer.save(
            user=self.request.user
        )


class HabitDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    serializer_class = HabitSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Habit.objects.filter(
            user=self.request.user
        )

# =========================================================
# Habit Complete / Uncomplete
# =========================================================

class HabitCompleteView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        habit = Habit.objects.filter(
            id=pk,
            user=request.user,
            is_active=True
        ).first()

        if not habit:

            return Response(
                {
                    "success": False,
                    "message": "Habit not found."
                },
                status=404
            )

        today = timezone.localdate()

        # Already completed today
        if habit.last_completed_date == today:

            return Response({
                "success": True,
                "message": "Habit already completed today.",
                "habit_id": habit.id,
                "current_streak": habit.current_streak,
                "longest_streak": habit.longest_streak,
                "last_completed_date": habit.last_completed_date,
            })

        # Continue streak
        if (
            habit.last_completed_date
            == today - timedelta(days=1)
        ):

            habit.current_streak += 1

        # New streak
        else:

            habit.current_streak = 1

        # Update longest streak
        if (
            habit.current_streak
            > habit.longest_streak
        ):

            habit.longest_streak = (
                habit.current_streak
            )

        habit.last_completed_date = today

        habit.save(
            update_fields=[
                "current_streak",
                "longest_streak",
                "last_completed_date",
                "updated_at",
            ]
        )

        return Response({

            "success": True,

            "message": "Habit completed for today.",

            "habit_id": habit.id,

            "current_streak": habit.current_streak,

            "longest_streak": habit.longest_streak,

            "last_completed_date":
                habit.last_completed_date,
        })


# =========================================================
# Productivity Analytics
# =========================================================

class ProductivityAnalyticsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        goals = Goal.objects.filter(
            user=request.user
        )

        tasks = Task.objects.filter(
            user=request.user
        )

        habits = Habit.objects.filter(
            user=request.user
        )

        # -------------------------
        # Task Statistics
        # -------------------------

        total_tasks = tasks.count()

        completed_tasks = tasks.filter(
            is_completed=True
        ).count()

        pending_tasks = tasks.filter(
            is_completed=False
        ).count()

        if total_tasks > 0:
            task_completion_percentage = round(
                (completed_tasks / total_tasks) * 100
            )
        else:
            task_completion_percentage = 0

        # -------------------------
        # Goal Statistics
        # -------------------------

        total_goals = goals.count()

        completed_goals = goals.filter(
            status="completed"
        ).count()

        average_goal_progress = goals.aggregate(
            average=Avg("progress")
        )["average"]

        if average_goal_progress is None:
            average_goal_progress = 0

        # -------------------------
        # Habit Statistics
        # -------------------------

        total_habits = habits.count()

        active_habits = habits.filter(
            is_active=True
        ).count()

        best_habit_streak = habits.aggregate(
            best=Max("longest_streak")
        )["best"]

        if best_habit_streak is None:
            best_habit_streak = 0

        # -------------------------
        # Trends & Time-Series Analytics (7-day window)
        # -------------------------
        today = timezone.localdate()
        daily_trends = []

        for i in range(6, -1, -1):
            day_date = today - timedelta(days=i)
            day_tasks = tasks.filter(task_date=day_date)
            d_total = day_tasks.count()
            d_completed = day_tasks.filter(is_completed=True).count()
            d_pct = round((d_completed / d_total) * 100) if d_total > 0 else 0

            day_water = WaterLog.objects.filter(user=request.user, date=day_date)
            w_total = sum(w.amount for w in day_water)

            daily_trends.append({
                "date": day_date.isoformat(),
                "day_name": day_date.strftime("%a"),
                "total_tasks": d_total,
                "completed_tasks": d_completed,
                "productivity_percentage": d_pct,
                "water_intake": w_total,
            })

        # Focus & Sleep summaries
        focus_mins = FocusSession.objects.filter(
            user=request.user,
            status="completed"
        ).aggregate(total=Sum("duration"))["total"] or 0

        recent_sleep = SleepLog.objects.filter(
            user=request.user,
            sleep_date__gte=today - timedelta(days=7)
        )
        avg_sleep = recent_sleep.aggregate(avg=Avg("duration"))["avg"] or 0

        habit_consistency = 0
        if total_habits > 0:
            completed_today_habits = habits.filter(last_completed_date=today).count()
            habit_consistency = round((completed_today_habits / total_habits) * 100)

        return Response({
            "success": True,
            "tasks": {
                "total": total_tasks,
                "completed": completed_tasks,
                "pending": pending_tasks,
                "completion_percentage": task_completion_percentage,
            },
            "goals": {
                "total": total_goals,
                "completed": completed_goals,
                "average_progress": round(average_goal_progress),
            },
            "habits": {
                "total": total_habits,
                "active": active_habits,
                "best_streak": best_habit_streak,
                "consistency_percentage": habit_consistency,
            },
            "daily_trends": daily_trends,
            "focus_minutes": focus_mins,
            "average_sleep_hours": round(float(avg_sleep), 1),
        })

    










class CalendarView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        start_date_str = request.query_params.get("start_date")
        end_date_str = request.query_params.get("end_date")
        month_str = request.query_params.get("month")
        selected_date_str = request.query_params.get("date")

        tasks_qs = Task.objects.filter(user=request.user).select_related("goal")

        if start_date_str and end_date_str:
            try:
                s_date = date.fromisoformat(start_date_str)
                e_date = date.fromisoformat(end_date_str)
                tasks_qs = tasks_qs.filter(task_date__gte=s_date, task_date__lte=e_date)
            except ValueError:
                pass
        elif month_str:
            try:
                parts = month_str.split("-")
                year = int(parts[0])
                month = int(parts[1])
                tasks_qs = tasks_qs.filter(task_date__year=year, task_date__month=month)
            except Exception:
                pass
        elif selected_date_str:
            try:
                s_date = date.fromisoformat(selected_date_str)
                tasks_qs = tasks_qs.filter(task_date=s_date)
            except ValueError:
                pass

        tasks = tasks_qs.order_by("task_date", "start_time")
        serializer = TaskSerializer(tasks, many=True)

        return Response({
            "success": True,
            "total_tasks": tasks.count(),
            "completed_tasks": tasks.filter(is_completed=True).count(),
            "pending_tasks": tasks.filter(is_completed=False).count(),
            "tasks": serializer.data
        })





class FocusSessionListCreateView(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = FocusSessionSerializer

    def get_queryset(self):
        return FocusSession.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FocusSessionDetailView(generics.RetrieveUpdateDestroyAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = FocusSessionSerializer

    def get_queryset(self):
        return FocusSession.objects.filter(
            user=self.request.user
        )

class FocusSessionCompleteView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):

        try:
            session = FocusSession.objects.get(
                id=pk,
                user=request.user
            )
        except FocusSession.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "Focus session not found."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        session.status = "completed"

        if not session.ended_at:
            session.ended_at = timezone.now()

        session.save()

        return Response({
            "success": True,
            "message": "Focus session completed.",
            "session": FocusSessionSerializer(session).data
        })




class FocusAnalyticsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        sessions = FocusSession.objects.filter(
            user=request.user
        )

        completed_sessions = sessions.filter(
            status="completed"
        )

        total_sessions = sessions.count()
        completed_count = completed_sessions.count()

        total_focus_minutes = completed_sessions.aggregate(
            total=Sum("duration")
        )["total"] or 0

        average_session = completed_sessions.aggregate(
            average=Avg("duration")
        )["average"] or 0

        today = timezone.localdate()

        today_sessions = completed_sessions.filter(
            started_at__date=today
        )

        today_focus_minutes = today_sessions.aggregate(
            total=Sum("duration")
        )["total"] or 0

        return Response({
            "success": True,

            "sessions": {
                "total": total_sessions,
                "completed": completed_count,
                "interrupted": sessions.filter(
                    status="interrupted"
                ).count(),
            },

            "focus_time": {
                "total_minutes": total_focus_minutes,
                "today_minutes": today_focus_minutes,
                "average_session_minutes": round(
                    float(average_session), 1
                ),
            }
        })


class WaterLogListCreateView(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = WaterLogSerializer

    def get_queryset(self):
        return WaterLog.objects.filter(
            user=self.request.user
        ).order_by("-date", "-created_at")

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user
        )
class WaterLogDetailView(generics.RetrieveDestroyAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = WaterLogSerializer

    def get_queryset(self):
        return WaterLog.objects.filter(
            user=self.request.user
        )
class TodayWaterView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()

        logs = WaterLog.objects.filter(
            user=request.user,
            date=today
        )

        total = sum(
            log.amount for log in logs
        )

        profile = LifeProfile.objects.filter(
            user=request.user
        ).first()

        goal = profile.water_intake_goal if profile else 0

        percentage = 0

        if goal > 0:
            percentage = min(
                round((total / goal) * 100),
                100
            )

        serializer = WaterLogSerializer(
            logs,
            many=True
        )

        return Response({
            "success": True,
            "date": today,
            "goal": goal,
            "consumed": total,
            "remaining": max(goal - total, 0),
            "percentage": percentage,
            "logs": serializer.data
        })

    def post(self, request):
        today = timezone.localdate()
        amount = int(request.data.get("amount", 1))
        amount = max(1, amount)
        WaterLog.objects.create(
            user=request.user,
            amount=amount,
            date=today
        )
        return self.get(request)

    def delete(self, request):
        today = timezone.localdate()
        last_log = WaterLog.objects.filter(
            user=request.user,
            date=today
        ).order_by("-created_at").first()
        if last_log:
            last_log.delete()
        return self.get(request)




class SleepLogListCreateView(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = SleepLogSerializer

    def get_queryset(self):
        return SleepLog.objects.filter(
            user=self.request.user
        ).order_by("-sleep_date", "-created_at")

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user
        )

class SleepLogDetailView(generics.RetrieveUpdateDestroyAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = SleepLogSerializer

    def get_queryset(self):
        return SleepLog.objects.filter(
            user=self.request.user
        )

class TodaySleepView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()

        sleep = SleepLog.objects.filter(
            user=request.user,
            sleep_date=today
        ).order_by("-created_at").first()

        if not sleep:
            return Response({
                "success": True,
                "date": today,
                "has_data": False,
                "message": "No sleep data recorded for today.",
                "sleep": None
            })

        profile = LifeProfile.objects.filter(
            user=request.user
        ).first()

        target = (
            float(profile.sleep_hours_target)
            if profile
            else 0
        )

        duration = float(sleep.duration)

        percentage = 0

        if target > 0:
            percentage = round(
                (duration / target) * 100
            )

        return Response({
            "success": True,
            "date": today,
            "has_data": True,
            "target_hours": target,
            "duration_hours": duration,
            "percentage": percentage,
            "quality": sleep.quality,
            "sleep": SleepLogSerializer(sleep).data
        })

class SleepAnalyticsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        today = timezone.localdate()
        start_date = today - timedelta(days=6)

        sessions = SleepLog.objects.filter(
            user=request.user
        )

        recent_sleep = sessions.filter(
            sleep_date__gte=start_date,
            sleep_date__lte=today
        ).order_by("sleep_date")

        average_sleep = recent_sleep.aggregate(
            average=Avg("duration")
        )["average"] or 0

        profile = LifeProfile.objects.filter(
            user=request.user
        ).first()

        target = (
            float(profile.sleep_hours_target)
            if profile
            else 0
        )

        average_sleep = round(float(average_sleep), 1)

        target_percentage = 0

        if target > 0:
            target_percentage = round(
                (average_sleep / target) * 100
            )

        quality_values = list(
            recent_sleep.values_list(
                "quality",
                flat=True
            )
        )

        quality_score = {
            "poor": 1,
            "fair": 2,
            "good": 3,
            "excellent": 4,
        }

        average_quality = "No data"

        if quality_values:
            score = sum(
                quality_score.get(value, 0)
                for value in quality_values
            ) / len(quality_values)

            if score < 1.5:
                average_quality = "poor"
            elif score < 2.5:
                average_quality = "fair"
            elif score < 3.5:
                average_quality = "good"
            else:
                average_quality = "excellent"

        last_7_days = [
            {
                "date": sleep.sleep_date,
                "duration": float(sleep.duration),
                "quality": sleep.quality,
            }
            for sleep in recent_sleep
        ]

        return Response({
            "success": True,
            "summary": {
                "total_records": recent_sleep.count(),
                "average_sleep_hours": average_sleep,
                "target_hours": target,
                "target_percentage": target_percentage,
                "average_quality": average_quality,
            },
            "last_7_days": last_7_days,
        })


class ExerciseLogListCreateView(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = ExerciseLogSerializer

    def get_queryset(self):
        return ExerciseLog.objects.filter(
            user=self.request.user
        ).order_by("-exercise_date", "-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ExerciseLogDetailView(generics.RetrieveUpdateDestroyAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = ExerciseLogSerializer

    def get_queryset(self):
        return ExerciseLog.objects.filter(
            user=self.request.user
        )

class MeditationLogListCreateView(generics.ListCreateAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = MeditationLogSerializer

    def get_queryset(self):
        return MeditationLog.objects.filter(
            user=self.request.user
        ).order_by("-meditation_date", "-created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class MeditationLogDetailView(generics.RetrieveUpdateDestroyAPIView):

    permission_classes = [IsAuthenticated]
    serializer_class = MeditationLogSerializer

    def get_queryset(self):
        return MeditationLog.objects.filter(
            user=self.request.user
        )



class GenerateNotificationsView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        notifications = generate_user_notifications(
            request.user
        )

        serializer = NotificationSerializer(
            notifications,
            many=True
        )

        return Response({
            "success": True,
            "created_count": len(notifications),
            "notifications": serializer.data,
        })