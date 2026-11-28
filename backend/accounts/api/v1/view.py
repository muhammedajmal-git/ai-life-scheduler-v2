import re
import uuid
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate

from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from .serializer import SignupSerializer, UserSerializer

from django.views.decorators.csrf import csrf_protect
from django.utils.decorators import method_decorator
from django.middleware.csrf import get_token

from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_requests

from life.models import LifeProfile, DailyStreak


class SecureLogoutView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.COOKIES.get("refresh_token")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass

        response = Response({
            "success": True,
            "message": "Logout successful."
        })

        response.delete_cookie(
            "refresh_token",
            samesite="Lax"
        )

        return response

@method_decorator(csrf_protect, name="dispatch")


class CSRFTokenView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        token = get_token(request)

        return Response({
            "success": True,
            "csrfToken": token,
        })

class SecureRefreshView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        refresh_token = request.COOKIES.get("refresh_token")

        if not refresh_token:
            return Response(
                {
                    "success": False,
                    "message": "Refresh token not found."
                },
                status=401
            )

        try:
            refresh = RefreshToken(refresh_token)

            access_token = str(refresh.access_token)

            return Response({
                "success": True,
                "access": access_token,
            })

        except Exception:
            return Response(
                {
                    "success": False,
                    "message": "Invalid or expired refresh token."
                },
                status=401
            )


        
class SecureLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response(
                {
                    "success": False,
                    "message": "Email and password are required."
                },
                status=400
            )

        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is None:
            return Response(
                {
                    "success": False,
                    "message": "Invalid email or password."
                },
                status=401
            )

        if user.is_deleted or not user.is_active:
            return Response(
                {
                    "success": False,
                    "message": "This account is inactive."
                },
                status=403
            )

        refresh = RefreshToken.for_user(user)

        response = Response(
            {
                "success": True,
                "message": "Login successful.",
                "access": str(refresh.access_token),
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.role,
                }
            }
        )

        response.set_cookie(
            key="refresh_token",
            value=str(refresh),
            httponly=True,
            secure=not settings.DEBUG,
            samesite="Lax",
            path="/",
            max_age=7 * 24 * 60 * 60,
        )

        return response


    
class SignupView(generics.CreateAPIView):

    queryset = User.objects.all()
    serializer_class = SignupSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            errors = serializer.errors
            first_msg = None
            for field, field_errors in errors.items():
                msg = field_errors[0] if isinstance(field_errors, list) and field_errors else str(field_errors)
                clean_field = field.replace('_', ' ').capitalize()
                if field in ["non_field_errors", "detail"]:
                    first_msg = msg
                else:
                    first_msg = f"{clean_field}: {msg}"
                break

            return Response(
                {
                    "success": False,
                    "message": first_msg or "Signup failed. Please verify your details.",
                    "errors": errors,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = serializer.save()
        return Response(
            {
                "success": True,
                "message": "Account created successfully. Please login.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                }
            },
            status=status.HTTP_201_CREATED
        )


class MeView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        user = request.user
        first_name = request.data.get("first_name", user.first_name)
        last_name = request.data.get("last_name", user.last_name)
        phone = request.data.get("phone", user.phone)

        user.first_name = first_name
        user.last_name = last_name
        user.phone = phone
        user.save(update_fields=["first_name", "last_name", "phone", "modified_date"])

        return Response({
            "success": True,
            "message": "Profile updated successfully.",
            "user": UserSerializer(user).data
        })


class GoogleAuthView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        credential = request.data.get("credential")

        if not credential:
            return Response(
                {
                    "success": False,
                    "message": "Google credential token is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            target_client_id = getattr(settings, "GOOGLE_CLIENT_ID", "") or None
            idinfo = google_id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                target_client_id
            )

            email = idinfo.get("email")
            if not email:
                return Response(
                    {
                        "success": False,
                        "message": "Google account does not contain a verified email."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            given_name = idinfo.get("given_name", "")
            family_name = idinfo.get("family_name", "")

            user = User.objects.filter(email__iexact=email).first()

            if not user:
                base_username = re.sub(r'[^a-zA-Z0-9_]', '', email.split("@")[0])[:30]
                username = base_username
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{base_username}_{counter}"
                    counter += 1

                random_pass = uuid.uuid4().hex
                user = User.objects.create_user(
                    email=email,
                    username=username,
                    first_name=given_name,
                    last_name=family_name,
                    password=random_pass,
                    role=User.USER,
                    is_active=True,
                    is_verified=True,
                )

            if not user.is_active or user.is_deleted:
                return Response(
                    {
                        "success": False,
                        "message": "This account is inactive."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            LifeProfile.objects.get_or_create(user=user)
            DailyStreak.objects.get_or_create(user=user)

            refresh = RefreshToken.for_user(user)

            response = Response({
                "success": True,
                "message": "Google authentication successful.",
                "access": str(refresh.access_token),
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.role,
                }
            })

            response.set_cookie(
                key="refresh_token",
                value=str(refresh),
                httponly=True,
                secure=not settings.DEBUG,
                samesite="Lax",
                path="/",
                max_age=7 * 24 * 60 * 60,
            )

            return response

        except Exception as e:
            return Response(
                {
                    "success": False,
                    "message": "Invalid Google credential token. Please try again."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


class ChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not current_password or not new_password:
            return Response(
                {
                    "success": False,
                    "message": "Current password and new password are required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.check_password(current_password):
            return Response(
                {
                    "success": False,
                    "message": "Current password is incorrect."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(new_password) < 8:
            return Response(
                {
                    "success": False,
                    "message": "New password must be at least 8 characters long."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if confirm_password and new_password != confirm_password:
            return Response(
                {
                    "success": False,
                    "message": "New passwords do not match."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        return Response({
            "success": True,
            "message": "Password changed successfully."
        })


class DeleteAccountView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        password = request.data.get("password")

        if password and not user.check_password(password):
            return Response(
                {
                    "success": False,
                    "message": "Password confirmation failed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = False
        user.is_deleted = True
        user.save(update_fields=["is_active", "is_deleted", "modified_date"])

        refresh_token = request.COOKIES.get("refresh_token")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass

        response = Response({
            "success": True,
            "message": "Your account has been deactivated."
        })

        response.delete_cookie(
            "refresh_token",
            samesite="Lax"
        )

        return response
