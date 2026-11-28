from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from life.models import Goal, Task, LifeProfile


User = get_user_model()


class IsAdminUserRole:

    @staticmethod
    def check(user):
        return user.is_authenticated and user.role == User.ADMIN


class AdminDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not IsAdminUserRole.check(request.user):
            return Response(
                {
                    "success": False,
                    "message": "Admin access required."
                },
                status=403
            )

        total_users = User.objects.filter(
            role=User.USER,
            is_deleted=False
        ).count()

        active_users = User.objects.filter(
            role=User.USER,
            is_active=True,
            is_deleted=False
        ).count()

        inactive_users = User.objects.filter(
            role=User.USER,
            is_active=False,
            is_deleted=False
        ).count()

        total_goals = Goal.objects.count()
        total_tasks = Task.objects.count()

        completed_tasks = Task.objects.filter(
            is_completed=True
        ).count()

        completed_goals = Goal.objects.filter(
            status="completed"
        ).count()

        return Response({
            "success": True,
            "statistics": {
                "total_users": total_users,
                "active_users": active_users,
                "inactive_users": inactive_users,
                "total_goals": total_goals,
                "completed_goals": completed_goals,
                "total_tasks": total_tasks,
                "completed_tasks": completed_tasks,
            }
        })


class AdminUsersView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if not IsAdminUserRole.check(request.user):
            return Response(
                {
                    "success": False,
                    "message": "Admin access required."
                },
                status=403
            )

        users = User.objects.filter(
            role=User.USER,
            is_deleted=False
        ).order_by("-date_joined")

        search = request.GET.get("search")

        if search:
            users = users.filter(
                username__icontains=search
            ) | users.filter(
                email__icontains=search
            )

        data = []

        for user in users:

            profile = LifeProfile.objects.filter(
                user=user
            ).first()

            data.append({
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "phone": user.phone,
                "is_active": user.is_active,
                "is_verified": user.is_verified,
                "date_joined": user.date_joined,
                "profile_completion": (
                    profile.get_completion_percentage()
                    if profile else 0
                )
            })

        return Response({
            "success": True,
            "count": len(data),
            "users": data
        })


class AdminUserDeleteView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):

        if not IsAdminUserRole.check(request.user):
            return Response(
                {
                    "success": False,
                    "message": "Admin access required."
                },
                status=403
            )

        try:
            user = User.objects.get(
                id=pk,
                role=User.USER,
                is_deleted=False
            )
        except User.DoesNotExist:
            return Response(
                {
                    "success": False,
                    "message": "User not found."
                },
                status=404
            )

        user.is_deleted = True
        user.is_active = False
        user.save(
            update_fields=["is_deleted", "is_active"]
        )

        return Response({
            "success": True,
            "message": "User deleted successfully."
        })