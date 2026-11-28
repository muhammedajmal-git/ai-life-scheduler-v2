from django.db import models
from accounts.models import User


class LifeProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="life_profile"
    )

    # -------------------------
    # 1. Basic Information
    # -------------------------

    date_of_birth = models.DateField(
        blank=True,
        null=True
    )

    occupation = models.CharField(
        max_length=100,
        blank=True
    )

    city = models.CharField(
        max_length=100,
        blank=True
    )

    # -------------------------
    # 2. Time & Work
    # -------------------------

    wake_up_time = models.TimeField(
        blank=True,
        null=True
    )

    sleep_time = models.TimeField(
        blank=True,
        null=True
    )

    work_start_time = models.TimeField(
        blank=True,
        null=True
    )

    work_end_time = models.TimeField(
        blank=True,
        null=True
    )

    work_hours = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        blank=True,
        null=True
    )

    # -------------------------
    # 3. Goals
    # -------------------------

    main_goal = models.TextField(
        blank=True
    )

    secondary_goal = models.TextField(
        blank=True
    )

    daily_focus_hours = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        blank=True,
        null=True
    )

    # -------------------------
    # 4. Habits
    # -------------------------

    good_habits = models.TextField(
        blank=True
    )

    bad_habits = models.TextField(
        blank=True
    )

    # -------------------------
    # 5. Health
    # -------------------------

    EXERCISE_CHOICES = [
        ("gym", "Gym"),
        ("yoga", "Yoga"),
        ("running", "Running"),
        ("home", "Home Workout"),
        ("walking", "Walking"),
        ("none", "None"),
    ]

    exercise_type = models.CharField(
        max_length=20,
        choices=EXERCISE_CHOICES,
        default="none"
    )

    exercise_duration = models.PositiveIntegerField(
        default=0,
        help_text="Exercise duration in minutes"
    )

    DIET_CHOICES = [
        ("veg", "Vegetarian"),
        ("nonveg", "Non-Vegetarian"),
        ("vegan", "Vegan"),
        ("keto", "Keto"),
        ("balanced", "Balanced"),
    ]

    diet_type = models.CharField(
        max_length=20,
        choices=DIET_CHOICES,
        blank=True
    )

    water_intake_goal = models.PositiveIntegerField(
        default=8,
        help_text="Glasses per day"
    )

    sleep_hours_target = models.DecimalField(
        max_digits=3,
        decimal_places=1,
        default=8
    )

    # -------------------------
    # 6. Productivity
    # -------------------------

    study_hours = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        default=0
    )

    screen_time_limit = models.PositiveIntegerField(
        default=0,
        help_text="Screen time limit in minutes"
    )

    break_interval = models.PositiveIntegerField(
        default=60,
        help_text="Break interval in minutes"
    )

    # -------------------------
    # 7. Wellness
    # -------------------------

    STRESS_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]

    stress_level = models.CharField(
        max_length=10,
        choices=STRESS_CHOICES,
        blank=True
    )

    meditation_time = models.PositiveIntegerField(
        default=0,
        help_text="Meditation time in minutes"
    )

    # -------------------------
    # 8. Preferences
    # -------------------------

    WORK_TIME_CHOICES = [
        ("morning", "Morning"),
        ("afternoon", "Afternoon"),
        ("evening", "Evening"),
        ("night", "Night"),
    ]

    preferred_work_time = models.CharField(
        max_length=20,
        choices=WORK_TIME_CHOICES,
        blank=True
    )

    weekend_plan = models.TextField(
        blank=True
    )

    # -------------------------
    # 9. AI Preferences
    # -------------------------

    AI_MODE_CHOICES = [
        ("strict", "Strict"),
        ("balanced", "Balanced"),
        ("flexible", "Flexible"),
    ]

    ai_mode = models.CharField(
        max_length=20,
        choices=AI_MODE_CHOICES,
        default="balanced"
    )

    # -------------------------
    # Timestamps
    # -------------------------

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def get_completion_percentage(self):

        required_fields = [
            "date_of_birth",
            "occupation",
            "city",

            "wake_up_time",
            "sleep_time",
            "work_start_time",
            "work_end_time",
            "work_hours",

            "main_goal",
            "daily_focus_hours",

            "good_habits",
            "bad_habits",

            "exercise_type",
            "exercise_duration",
            "diet_type",
            "water_intake_goal",
            "sleep_hours_target",

            "study_hours",
            "screen_time_limit",
            "break_interval",

            "stress_level",
            "meditation_time",

            "preferred_work_time",
            "weekend_plan",

            "ai_mode",
        ]

        completed = 0

        for field in required_fields:

            value = getattr(self, field)

            # Text fields
            if isinstance(value, str):

                if value.strip():
                    completed += 1

            # Date / Time / Decimal / Integer
            elif value is not None:

                completed += 1

        percentage = (
            completed / len(required_fields)
        ) * 100

        return round(percentage)


    def is_complete(self):

        return self.get_completion_percentage() == 100


    

    def __str__(self):
        return f"{self.user.username} - Life Profile"




# =========================================================
# Goal
# =========================================================

class Goal(models.Model):

    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("completed", "Completed"),
        ("paused", "Paused"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="goals"
    )

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=50,
        default="General",
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    target_date = models.DateField(
        blank=True,
        null=True
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default="medium"
    )

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default="active"
    )

    progress = models.PositiveIntegerField(
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title


# =========================================================
# Task
# =========================================================

class Task(models.Model):

    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="tasks"
    )

    goal = models.ForeignKey(
        Goal,
        on_delete=models.SET_NULL,
        related_name="tasks",
        blank=True,
        null=True
    )

    title = models.CharField(
        max_length=200
    )

    description = models.TextField(
        blank=True
    )

    task_date = models.DateField()

    start_time = models.TimeField(
        blank=True,
        null=True
    )

    end_time = models.TimeField(
        blank=True,
        null=True
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default="medium"
    )

    is_completed = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title



# =========================================================
# Daily Streak
# =========================================================

class DailyStreak(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="daily_streak"
    )

    current_streak = models.PositiveIntegerField(
        default=0
    )

    longest_streak = models.PositiveIntegerField(
        default=0
    )

    last_completed_date = models.DateField(
        blank=True,
        null=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.current_streak} days"


# =========================================================
# Notification / Reminder
# =========================================================

class Notification(models.Model):

    TYPE_CHOICES = [
        ("task", "Task"),
        ("habit", "Habit"),
        ("water", "Water"),
        ("sleep", "Sleep"),
        ("exercise", "Exercise"),
        ("goal", "Goal"),
        ("ai", "AI"),
        ("general", "General"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notifications"
    )

    title = models.CharField(
        max_length=200
    )

    message = models.TextField()

    notification_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default="general"
    )

    reminder_time = models.DateTimeField(
        blank=True,
        null=True
    )

    is_read = models.BooleanField(
        default=False
    )

    is_completed = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.title}"



# =========================================================
# Habit
# =========================================================

class Habit(models.Model):

    FREQUENCY_CHOICES = [
        ("daily", "Daily"),
        ("weekly", "Weekly"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="habits"
    )

    title = models.CharField(
        max_length=200
    )

    description = models.TextField(
        blank=True
    )

    frequency = models.CharField(
        max_length=10,
        choices=FREQUENCY_CHOICES,
        default="daily"
    )

    target_days = models.PositiveIntegerField(
        default=7
    )

    is_active = models.BooleanField(
        default=True
    )

    current_streak = models.PositiveIntegerField(
        default=0
    )

    longest_streak = models.PositiveIntegerField(
        default=0
    )

    last_completed_date = models.DateField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title



class FocusSession(models.Model):

    STATUS_CHOICES = [
        ("completed", "Completed"),
        ("interrupted", "Interrupted"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="focus_sessions"
    )

    task = models.ForeignKey(
        Task,
        on_delete=models.SET_NULL,
        related_name="focus_sessions",
        blank=True,
        null=True
    )

    duration = models.PositiveIntegerField(
        help_text="Focus duration in minutes"
    )

    started_at = models.DateTimeField()

    ended_at = models.DateTimeField(
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="completed"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.duration} min"



class WaterLog(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="water_logs"
    )

    amount = models.PositiveIntegerField(
        help_text="Water amount in glasses"
    )

    date = models.DateField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.amount} glasses - {self.date}"


class SleepLog(models.Model):

    QUALITY_CHOICES = [
        ("poor", "Poor"),
        ("fair", "Fair"),
        ("good", "Good"),
        ("excellent", "Excellent"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sleep_logs"
    )

    sleep_date = models.DateField()

    bedtime = models.DateTimeField()

    wake_time = models.DateTimeField()

    duration = models.DecimalField(
        max_digits=4,
        decimal_places=1,
        help_text="Sleep duration in hours"
    )

    quality = models.CharField(
        max_length=15,
        choices=QUALITY_CHOICES,
        default="good"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.sleep_date} - {self.duration} hours"

class ExerciseLog(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="exercise_logs"
    )

    exercise_type = models.CharField(
        max_length=50
    )

    duration = models.PositiveIntegerField(
        help_text="Exercise duration in minutes"
    )

    exercise_date = models.DateField()

    calories_burned = models.PositiveIntegerField(
        default=0
    )

    notes = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.exercise_type} - {self.duration} min"

class MeditationLog(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="meditation_logs"
    )

    duration = models.PositiveIntegerField(
        help_text="Meditation duration in minutes"
    )

    meditation_date = models.DateField()

    notes = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - Meditation - {self.duration} min"


# =========================================================
# AI Chat Message (Persistent History)
# =========================================================

class AIChatMessage(models.Model):

    ROLE_CHOICES = [
        ("user", "User"),
        ("ai", "AI Assistant"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="ai_chat_messages"
    )

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES
    )

    message = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.role} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"


# =========================================================
# AI Life Plan (Structured Plan Generation & Approval)
# =========================================================

class AILifePlan(models.Model):

    STATUS_CHOICES = [
        ("pending", "Pending Approval"),
        ("approved", "Approved"),
        ("discarded", "Discarded"),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="ai_life_plans"
    )

    plan_data = models.JSONField(
        default=dict
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    explanation = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} - Life Plan #{self.id} ({self.status})"
