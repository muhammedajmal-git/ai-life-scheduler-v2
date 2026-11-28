from django.contrib import admin
from .models import (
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


@admin.register(LifeProfile)
class LifeProfileAdmin(admin.ModelAdmin):
    list_display = ["user", "occupation", "city", "ai_mode", "created_at"]
    search_fields = ["user__email", "user__username", "occupation", "city"]


@admin.register(Goal)
class GoalAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "category", "priority", "status", "progress", "target_date"]
    list_filter = ["status", "priority", "category"]
    search_fields = ["title", "description", "user__email"]


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "task_date", "start_time", "end_time", "priority", "is_completed"]
    list_filter = ["is_completed", "priority", "task_date"]
    search_fields = ["title", "description", "user__email"]


@admin.register(DailyStreak)
class DailyStreakAdmin(admin.ModelAdmin):
    list_display = ["user", "current_streak", "longest_streak", "last_completed_date"]


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "notification_type", "is_read", "created_at"]
    list_filter = ["notification_type", "is_read"]
    search_fields = ["title", "message", "user__email"]


@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "frequency", "target_days", "current_streak", "is_active"]
    list_filter = ["frequency", "is_active"]
    search_fields = ["title", "user__email"]


@admin.register(FocusSession)
class FocusSessionAdmin(admin.ModelAdmin):
    list_display = ["user", "duration", "status", "started_at", "ended_at"]
    list_filter = ["status"]


@admin.register(WaterLog)
class WaterLogAdmin(admin.ModelAdmin):
    list_display = ["user", "amount", "date", "created_at"]
    list_filter = ["date"]


@admin.register(SleepLog)
class SleepLogAdmin(admin.ModelAdmin):
    list_display = ["user", "sleep_date", "duration", "quality", "created_at"]
    list_filter = ["quality", "sleep_date"]


@admin.register(ExerciseLog)
class ExerciseLogAdmin(admin.ModelAdmin):
    list_display = ["user", "exercise_type", "duration", "calories_burned", "exercise_date"]


@admin.register(MeditationLog)
class MeditationLogAdmin(admin.ModelAdmin):
    list_display = ["user", "duration", "meditation_date", "created_at"]


@admin.register(AIChatMessage)
class AIChatMessageAdmin(admin.ModelAdmin):
    list_display = ["user", "role", "created_at"]
    list_filter = ["role"]
    search_fields = ["message", "user__email"]


@admin.register(AILifePlan)
class AILifePlanAdmin(admin.ModelAdmin):
    list_display = ["user", "status", "created_at"]
    list_filter = ["status"]

