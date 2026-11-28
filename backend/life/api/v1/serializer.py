from rest_framework import serializers
from life.models import (
    LifeProfile,
    Goal,
    Task,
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


# =========================================================
# AI Chat Serializer
# =========================================================

class AIChatSerializer(serializers.Serializer):

    message = serializers.CharField(
        required=True,
        allow_blank=False
    )



class LifeProfileSerializer(serializers.ModelSerializer):

    completion_percentage = serializers.SerializerMethodField()
    is_complete = serializers.SerializerMethodField()

    class Meta:
        model = LifeProfile

        fields = "__all__"

        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
            "completion_percentage",
            "is_complete",
        ]

    def get_completion_percentage(self, obj):
        return obj.get_completion_percentage()

    def get_is_complete(self, obj):
        return obj.is_complete()

    def validate(self, attrs):

        required_fields = [
            "date_of_birth",
            "occupation",
            "city",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        return attrs

class BasicInformationSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile
        fields = [
            "date_of_birth",
            "occupation",
            "city",
        ]

    def validate(self, attrs):

        for field in ["date_of_birth", "occupation", "city"]:
            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        return attrs
class TimeWorkSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile
        fields = [
            "wake_up_time",
            "sleep_time",
            "work_start_time",
            "work_end_time",
            "work_hours",
        ]

    def validate(self, attrs):

        required_fields = [
            "wake_up_time",
            "sleep_time",
            "work_start_time",
            "work_end_time",
            "work_hours",
        ]

        for field in required_fields:
            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        if attrs["work_hours"] <= 0:
            raise serializers.ValidationError({
                "work_hours": "Work hours must be greater than 0."
            })

        return attrs

# =========================================================
# Step 3 — Goals
# =========================================================

class GoalsSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "main_goal",
            "secondary_goal",
            "daily_focus_hours",
        ]

    def validate(self, attrs):

        required_fields = [
            "main_goal",
            "daily_focus_hours",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        if attrs["daily_focus_hours"] <= 0:
            raise serializers.ValidationError({
                "daily_focus_hours":
                    "Daily focus hours must be greater than 0."
            })

        if attrs.get("secondary_goal"):
            attrs["secondary_goal"] = attrs["secondary_goal"].strip()

        attrs["main_goal"] = attrs["main_goal"].strip()

        return attrs

# =========================================================
# Step 4 — Habits
# =========================================================

class HabitsSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "good_habits",
            "bad_habits",
        ]

    def validate(self, attrs):

        if not attrs.get("good_habits"):
            raise serializers.ValidationError({
                "good_habits": "Good habits are required."
            })

        if not attrs.get("bad_habits"):
            raise serializers.ValidationError({
                "bad_habits": "Bad habits are required."
            })

        attrs["good_habits"] = attrs["good_habits"].strip()
        attrs["bad_habits"] = attrs["bad_habits"].strip()

        return attrs

# =========================================================
# Step 5 — Health
# =========================================================

class HealthSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "exercise_type",
            "exercise_duration",
            "diet_type",
            "water_intake_goal",
            "sleep_hours_target",
        ]

    def validate(self, attrs):

        required_fields = [
            "exercise_type",
            "exercise_duration",
            "diet_type",
            "water_intake_goal",
            "sleep_hours_target",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        if attrs["exercise_duration"] < 0:
            raise serializers.ValidationError({
                "exercise_duration":
                    "Exercise duration cannot be negative."
            })

        if attrs["water_intake_goal"] <= 0:
            raise serializers.ValidationError({
                "water_intake_goal":
                    "Water intake goal must be greater than 0."
            })

        if attrs["sleep_hours_target"] <= 0:
            raise serializers.ValidationError({
                "sleep_hours_target":
                    "Sleep hours target must be greater than 0."
            })

        return attrs

# =========================================================
# Step 6 — Productivity
# =========================================================

class ProductivitySerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "study_hours",
            "screen_time_limit",
            "break_interval",
        ]

    def validate(self, attrs):

        required_fields = [
            "study_hours",
            "screen_time_limit",
            "break_interval",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        if attrs["study_hours"] < 0:
            raise serializers.ValidationError({
                "study_hours":
                    "Study hours cannot be negative."
            })

        if attrs["screen_time_limit"] <= 0:
            raise serializers.ValidationError({
                "screen_time_limit":
                    "Screen time limit must be greater than 0."
            })

        if attrs["break_interval"] <= 0:
            raise serializers.ValidationError({
                "break_interval":
                    "Break interval must be greater than 0."
            })

        return attrs

# =========================================================
# Step 7 — Wellness
# =========================================================

class WellnessSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "stress_level",
            "meditation_time",
        ]

    def validate(self, attrs):

        required_fields = [
            "stress_level",
            "meditation_time",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        if attrs["meditation_time"] < 0:
            raise serializers.ValidationError({
                "meditation_time":
                    "Meditation time cannot be negative."
            })

        return attrs

# =========================================================
# Step 8 — Preferences
# =========================================================

class PreferencesSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "preferred_work_time",
            "weekend_plan",
        ]

    def validate(self, attrs):

        required_fields = [
            "preferred_work_time",
            "weekend_plan",
        ]

        for field in required_fields:

            value = attrs.get(field)

            if value is None or value == "":
                raise serializers.ValidationError({
                    field: f"{field.replace('_', ' ').title()} is required."
                })

        attrs["weekend_plan"] = attrs["weekend_plan"].strip()

        return attrs

# =========================================================
# Step 9 — AI Preferences
# =========================================================

class AIPreferencesSerializer(serializers.ModelSerializer):

    class Meta:
        model = LifeProfile

        fields = [
            "ai_mode",
        ]

    def validate(self, attrs):

        if not attrs.get("ai_mode"):
            raise serializers.ValidationError({
                "ai_mode": "AI mode is required."
            })

        return attrs



# =========================================================
# Goal Serializer
# =========================================================




class GoalSerializer(serializers.ModelSerializer):

    tasks_count = serializers.SerializerMethodField()
    completed_tasks_count = serializers.SerializerMethodField()

    class Meta:
        model = Goal

        fields = [
            "id",
            "title",
            "category",
            "description",
            "target_date",
            "priority",
            "status",
            "progress",
            "tasks_count",
            "completed_tasks_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "tasks_count",
            "completed_tasks_count",
            "created_at",
            "updated_at",
        ]

    def get_tasks_count(self, obj):
        return obj.tasks.count()

    def get_completed_tasks_count(self, obj):
        return obj.tasks.filter(is_completed=True).count()

    def validate_progress(self, value):

        if value < 0 or value > 100:
            raise serializers.ValidationError(
                "Progress must be between 0 and 100."
            )

        return value


# =========================================================
# Task Serializer
# =========================================================

class TaskSerializer(serializers.ModelSerializer):

    goal_title = serializers.ReadOnlyField(source="goal.title")

    class Meta:
        model = Task

        fields = [
            "id",
            "goal",
            "goal_title",
            "title",
            "description",
            "task_date",
            "start_time",
            "end_time",
            "priority",
            "is_completed",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "goal_title",
            "created_at",
            "updated_at",
        ]

    def validate_goal(self, value):
        if value is not None and "request" in self.context:
            request = self.context["request"]
            if hasattr(request, "user") and value.user != request.user:
                raise serializers.ValidationError("You can only link to your own goals.")
        return value

# =========================================================
# Notification Serializer
# =========================================================

class NotificationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Notification

        fields = [
            "id",
            "title",
            "message",
            "notification_type",
            "reminder_time",
            "is_read",
            "is_completed",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]




# =========================================================
# Habit Serializer
# =========================================================

class HabitSerializer(serializers.ModelSerializer):

    class Meta:
        model = Habit

        fields = [
            "id",
            "title",
            "description",
            "frequency",
            "target_days",
            "is_active",
            "current_streak",
            "longest_streak",
            "last_completed_date",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "current_streak",
            "longest_streak",
            "last_completed_date",
            "created_at",
            "updated_at",
        ]

    def validate_target_days(self, value):

        if value < 1 or value > 7:
            raise serializers.ValidationError(
                "Target days must be between 1 and 7."
            )

        return value




class FocusSessionSerializer(serializers.ModelSerializer):

    class Meta:
        model = FocusSession
        fields = [
            "id",
            "task",
            "duration",
            "started_at",
            "ended_at",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_duration(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Duration must be greater than 0."
            )

        return value

    def validate_task(self, task):
        if task is not None and task.user != self.context["request"].user:
            raise serializers.ValidationError(
                "You can only use your own tasks."
            )

        return task





class WaterLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = WaterLog
        fields = [
            "id",
            "amount",
            "date",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Water amount must be greater than 0."
            )

        return value


class SleepLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = SleepLog
        fields = [
            "id",
            "sleep_date",
            "bedtime",
            "wake_time",
            "duration",
            "quality",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_duration(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Sleep duration must be greater than 0."
            )

        if value > 24:
            raise serializers.ValidationError(
                "Sleep duration cannot be more than 24 hours."
            )

        return value

    def validate(self, data):
        bedtime = data.get("bedtime")
        wake_time = data.get("wake_time")

        if bedtime and wake_time and wake_time <= bedtime:
            raise serializers.ValidationError({
                "wake_time": "Wake time must be after bedtime."
            })

        return data


class ExerciseLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = ExerciseLog
        fields = [
            "id",
            "exercise_type",
            "duration",
            "exercise_date",
            "calories_burned",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_duration(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Exercise duration must be greater than 0."
            )
        return value

class MeditationLogSerializer(serializers.ModelSerializer):

    class Meta:
        model = MeditationLog
        fields = [
            "id",
            "duration",
            "meditation_date",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_duration(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Meditation duration must be greater than 0."
            )
        return value


class AIChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIChatMessage
        fields = ["id", "role", "message", "created_at"]
        read_only_fields = ["id", "created_at"]


class AILifePlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = AILifePlan
        fields = ["id", "plan_data", "status", "explanation", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
