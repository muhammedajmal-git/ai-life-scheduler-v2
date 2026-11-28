from django.urls import path

from life.api.v1.admin_views import (
    AdminDashboardView,
    AdminUsersView,
    AdminUserDeleteView,
)
from .view import (
    LifeProfileView,
    BasicInformationView,
    TimeWorkView,
    GoalsView,
    HabitsView,
    HealthView,
    ProductivityView,
    WellnessView,
    PreferencesView,
    AIPreferencesView,
    AIChatView,
    AIChatHistoryView,
    GenerateAILifePlanView,
    ApproveAILifePlanView,
    CurrentAILifePlanView,
    ProfileCompletionView,
    GoalListCreateView,
    GoalDetailView,
    TaskListCreateView,
    TaskDetailView,
    DashboardSummaryView,
    TaskCompleteView,
    StreakView,
    NotificationListCreateView,
    NotificationDetailView,
    NotificationReadView,
    HabitListCreateView,
    HabitDetailView,
    HabitCompleteView,
    ProductivityAnalyticsView,
    CalendarView,
    FocusSessionListCreateView,
    FocusSessionDetailView,
    FocusSessionCompleteView,
    FocusAnalyticsView,
    WaterLogListCreateView,
    WaterLogDetailView,
    TodayWaterView,
    SleepLogListCreateView,
    SleepLogDetailView,
    TodaySleepView,
    SleepAnalyticsView,
    ExerciseLogListCreateView,
    ExerciseLogDetailView,
    MeditationLogListCreateView,
    MeditationLogDetailView,
    GenerateNotificationsView,
)


urlpatterns = [

    # Full Life Profile
    path(
        "profile/",
        LifeProfileView.as_view(),
        name="life-profile"
    ),

    # Step 1
    path(
        "profile/basic/",
        BasicInformationView.as_view(),
        name="basic-information"
    ),

    # Step 2
    path(
        "profile/time-work/",
        TimeWorkView.as_view(),
        name="time-work"
    ),

    # Step 3
    path(
        "profile/goals/",
        GoalsView.as_view(),
        name="goals"
    ),

    # Step 4
    path(
        "profile/habits/",
        HabitsView.as_view(),
        name="habits"
    ),

    # Step 5
    path(
        "profile/health/",
        HealthView.as_view(),
        name="health"
    ),

    # Step 6
    path(
        "profile/productivity/",
        ProductivityView.as_view(),
        name="productivity"
    ),

    # Step 7
    path(
        "profile/wellness/",
        WellnessView.as_view(),
        name="wellness"
    ),

    # Step 8
    path(
        "profile/preferences/",
        PreferencesView.as_view(),
        name="preferences"
    ),

    # Step 9
    path(
        "profile/ai-preferences/",
        AIPreferencesView.as_view(),
        name="ai-preferences"
    ),

    # AI Chat & History
    path(
        "ai/chat/",
        AIChatView.as_view(),
        name="ai-chat"
    ),
    path(
        "ai/chat/history/",
        AIChatHistoryView.as_view(),
        name="ai-chat-history"
    ),

    # Intelligent Life Plan Generator & Review
    path(
        "ai/generate-plan/",
        GenerateAILifePlanView.as_view(),
        name="ai-generate-plan"
    ),
    path(
        "ai/approve-plan/",
        ApproveAILifePlanView.as_view(),
        name="ai-approve-plan"
    ),
    path(
        "ai/current-plan/",
        CurrentAILifePlanView.as_view(),
        name="ai-current-plan"
    ),
    path(
        "ai/daily-plan/",
        GenerateAILifePlanView.as_view(),
        name="ai-daily-plan"
    ),
    path(
        "ai/weekly-report/",
        ProductivityAnalyticsView.as_view(),
        name="ai-weekly-report"
    ),
    path(
        "profile/completion/",
        ProfileCompletionView.as_view(),
        name="profile-completion"
    ),
    # =========================================================
    # Goals
    # =========================================================

    path(
        "goals/",
        GoalListCreateView.as_view(),
        name="goal-list-create"
    ),

    path(
        "goals/<int:pk>/",
        GoalDetailView.as_view(),
        name="goal-detail"
    ),
    # =========================================================
    # Tasks
    # =========================================================

    path(
        "tasks/",
        TaskListCreateView.as_view(),
        name="task-list-create"
    ),

    path(
        "tasks/<int:pk>/",
        TaskDetailView.as_view(),
        name="task-detail"
    ),
    path(
        "dashboard/summary/",
        DashboardSummaryView.as_view(),
        name="dashboard-summary"
    ),
    path(
        "tasks/<int:pk>/complete/",
        TaskCompleteView.as_view(),
        name="task-complete"
    ),
    path(
        "streak/",
        StreakView.as_view(),
        name="streak"
    ),
    # =========================================================
    # Notifications
    # =========================================================

    path(
        "notifications/",
        NotificationListCreateView.as_view(),
        name="notification-list-create"
    ),

    path(
        "notifications/<int:pk>/",
        NotificationDetailView.as_view(),
        name="notification-detail"
    ),

    path(
        "notifications/<int:pk>/read/",
        NotificationReadView.as_view(),
        name="notification-read"
    ),
    # =========================================================
    # Habits
    # =========================================================

    path(
        "habits/",
        HabitListCreateView.as_view(),
        name="habit-list-create"
    ),

    path(
        "habits/<int:pk>/",
        HabitDetailView.as_view(),
        name="habit-detail"
    ),

    path(
        "habits/<int:pk>/complete/",
        HabitCompleteView.as_view(),
        name="habit-complete"
    ),
    path(
        "analytics/productivity/",
        ProductivityAnalyticsView.as_view(),
        name="productivity-analytics"
    ),
    path(
        "calendar/", 
        CalendarView.as_view(), 
        name="calendar"
    ),
    path(
        "focus-sessions/",
        FocusSessionListCreateView.as_view(),
        name="focus-session-list-create"
    ),

    path(
        "focus-sessions/<int:pk>/",
        FocusSessionDetailView.as_view(),
        name="focus-session-detail"
    ),

    path(
        "focus-sessions/<int:pk>/complete/",
        FocusSessionCompleteView.as_view(),
        name="focus-session-complete"
    ),
    path(
        "analytics/focus/",
        FocusAnalyticsView.as_view(),
        name="focus-analytics"
    ),
    path(
        "water/",
        WaterLogListCreateView.as_view(),
        name="water-list-create"
    ),

    path(
        "water/today/",
        TodayWaterView.as_view(),
        name="water-today"
    ),

    path(
        "water/<int:pk>/",
        WaterLogDetailView.as_view(),
        name="water-detail"
    ),
    path(
        "sleep/",
        SleepLogListCreateView.as_view(),
        name="sleep-list-create"
    ),

    path(
        "sleep/today/",
        TodaySleepView.as_view(),
        name="sleep-today"
    ),

    path(
        "sleep/<int:pk>/",
        SleepLogDetailView.as_view(),
        name="sleep-detail"
    ),
    path(
        "analytics/sleep/",
        SleepAnalyticsView.as_view(),
        name="sleep-analytics"
    ),
    path(
        "exercise/",
        ExerciseLogListCreateView.as_view(),
        name="exercise-list-create"
    ),

    path(
        "exercise/<int:pk>/",
        ExerciseLogDetailView.as_view(),
        name="exercise-detail"
    ),

    path(
        "meditation/",
        MeditationLogListCreateView.as_view(),
        name="meditation-list-create"
    ),

    path(
        "meditation/<int:pk>/",
        MeditationLogDetailView.as_view(),
        name="meditation-detail"
    ),
    path(
        "notifications/generate/",
        GenerateNotificationsView.as_view(),
        name="generate-notifications"
    ),

    path(
        "admin/dashboard/",
        AdminDashboardView.as_view(),
        name="admin-dashboard"
    ),

    path(
        "admin/users/",
        AdminUsersView.as_view(),
        name="admin-users"
    ),

    path(
        "admin/users/<int:pk>/delete/",
        AdminUserDeleteView.as_view(),
        name="admin-user-delete"
    ),
]