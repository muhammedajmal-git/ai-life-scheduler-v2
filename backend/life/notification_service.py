from datetime import timedelta

from django.utils import timezone

from .models import (
    Notification,
    Task,
    Goal,
    LifeProfile,
)


def create_notification(
    user,
    title,
    message,
    notification_type="general",
):
    """
    Create a notification only if the same notification
    does not already exist today.
    """

    today = timezone.localdate()

    exists = Notification.objects.filter(
        user=user,
        title=title,
        notification_type=notification_type,
        created_at__date=today,
    ).exists()

    if exists:
        return None

    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
    )


def generate_user_notifications(user):

    notifications = []

    today = timezone.localdate()

    # --------------------------------
    # Profile check
    # --------------------------------

    profile = LifeProfile.objects.filter(
        user=user
    ).first()

    if not profile:
        notification = create_notification(
            user=user,
            title="Complete your Life Profile",
            message="Please complete your Life Profile to get personalized AI suggestions.",
            notification_type="ai",
        )

        if notification:
            notifications.append(notification)

        return notifications

    # --------------------------------
    # Pending task reminder
    # --------------------------------

    pending_tasks = Task.objects.filter(
        user=user,
        task_date=today,
        is_completed=False,
    )

    if pending_tasks.exists():

        notification = create_notification(
            user=user,
            title="Pending tasks",
            message=f"You have {pending_tasks.count()} pending task(s) for today.",
            notification_type="task",
        )

        if notification:
            notifications.append(notification)

    # --------------------------------
    # Goal reminder
    # --------------------------------

    active_goals = Goal.objects.filter(
        user=user,
        status="active",
    )

    if active_goals.exists():

        notification = create_notification(
            user=user,
            title="Keep working on your goals",
            message=f"You currently have {active_goals.count()} active goal(s).",
            notification_type="goal",
        )

        if notification:
            notifications.append(notification)

    # --------------------------------
    # Water reminder
    # --------------------------------

    if profile.water_intake_goal > 0:

        notification = create_notification(
            user=user,
            title="Stay hydrated",
            message=f"Your daily water goal is {profile.water_intake_goal} glasses. Remember to stay hydrated.",
            notification_type="water",
        )

        if notification:
            notifications.append(notification)

    # --------------------------------
    # Exercise reminder
    # --------------------------------

    if profile.exercise_type != "none":

        notification = create_notification(
            user=user,
            title="Exercise reminder",
            message=f"Remember your {profile.exercise_type} session today.",
            notification_type="exercise",
        )

        if notification:
            notifications.append(notification)

    # --------------------------------
    # Sleep reminder
    # --------------------------------

    if profile.sleep_hours_target > 0:

        notification = create_notification(
            user=user,
            title="Sleep reminder",
            message=f"Your sleep target is {profile.sleep_hours_target} hours. Maintain a healthy sleep schedule.",
            notification_type="sleep",
        )

        if notification:
            notifications.append(notification)

    return notifications