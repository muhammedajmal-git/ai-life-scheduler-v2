import logging
import re

from django.conf import settings
from django.contrib.auth import authenticate
from django.db import transaction
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
    OutstandingToken,
)
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from life.models import DailyStreak, LifeProfile

from .serializer import SignupSerializer, UserSerializer

logger = logging.getLogger(__name__)


def set_refresh_cookie(response, refresh_token):
    """Attach the HttpOnly JWT refresh cookie using production-aware settings."""
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=str(refresh_token),
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        domain=settings.AUTH_COOKIE_DOMAIN,
        path=settings.AUTH_COOKIE_PATH,
        max_age=settings.AUTH_COOKIE_MAX_AGE,
    )


def clear_refresh_cookie(response):
    """Expire the HttpOnly JWT refresh cookie with matching path, domain, and SameSite."""
    response.delete_cookie(
        key=settings.AUTH_COOKIE_NAME,
        path=settings.AUTH_COOKIE_PATH,
        domain=settings.AUTH_COOKIE_DOMAIN,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )


class SecureLogoutView(APIView):

    permission_classes = [AllowAny]
    throttle_scope = "auth"

    def post(self, request):
        refresh_token = request.COOKIES.get(settings.AUTH_COOKIE_NAME)
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass

        response = Response({
            "success": True,
            "message": "Logout successful.",
        })
        clear_refresh_cookie(response)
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
    throttle_scope = "auth"

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.AUTH_COOKIE_NAME)

        if not raw_refresh:
            return Response(
                {
                    "success": False,
                    "message": "Refresh token not found.",
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            token_obj = RefreshToken(raw_refresh)
            user_id = token_obj.payload.get("user_id")
            user = User.objects.filter(
                id=user_id,
                is_active=True,
                is_deleted=False,
            ).first()
            if not user:
                response = Response(
                    {
                        "success": False,
                        "message": "This account is inactive.",
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )
                clear_refresh_cookie(response)
                return response

            serializer = TokenRefreshSerializer(data={"refresh": raw_refresh})
            serializer.is_valid(raise_exception=True)
            validated = serializer.validated_data

            response = Response({
                "success": True,
                "access": validated["access"],
            })
            if "refresh" in validated:
                set_refresh_cookie(response, validated["refresh"])
            return response

        except (TokenError, InvalidToken):
            response = Response(
                {
                    "success": False,
                    "message": "Invalid or expired refresh token.",
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )
            clear_refresh_cookie(response)
            return response
        except Exception as exc:
            logger.warning("Refresh token error: %s", exc)
            response = Response(
                {
                    "success": False,
                    "message": "Invalid or expired refresh token.",
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )
            clear_refresh_cookie(response)
            return response


class SecureLoginView(APIView):

    permission_classes = [AllowAny]
    throttle_scope = "auth"

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response(
                {
                    "success": False,
                    "message": "Email and password are required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(
            request,
            username=email,
            password=password,
        )

        if user is None:
            return Response(
                {
                    "success": False,
                    "message": "Invalid email or password.",
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if user.is_deleted or not user.is_active:
            return Response(
                {
                    "success": False,
                    "message": "This account is inactive.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)

        response = Response({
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
            },
        })
        set_refresh_cookie(response, refresh)
        return response


class SignupView(generics.CreateAPIView):

    queryset = User.objects.all()
    serializer_class = SignupSerializer
    permission_classes = [AllowAny]
    throttle_scope = "auth"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            errors = serializer.errors
            first_msg = None
            for field, field_errors in errors.items():
                msg = (
                    field_errors[0]
                    if isinstance(field_errors, list) and field_errors
                    else str(field_errors)
                )
                clean_field = field.replace("_", " ").capitalize()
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
                status=status.HTTP_400_BAD_REQUEST,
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
                },
            },
            status=status.HTTP_201_CREATED,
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
            "user": UserSerializer(user).data,
        })


class GoogleAuthView(APIView):

    permission_classes = [AllowAny]
    throttle_scope = "auth"

    def post(self, request):
        credential = request.data.get("credential")

        if not credential:
            return Response(
                {
                    "success": False,
                    "message": "Google credential token is required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        target_client_id = (getattr(settings, "GOOGLE_CLIENT_ID", "") or "").strip()
        if not target_client_id:
            logger.error("GoogleAuthView rejected request: GOOGLE_CLIENT_ID is not configured.")
            return Response(
                {
                    "success": False,
                    "message": "Google authentication is not configured on the server.",
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            idinfo = google_id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                target_client_id,
            )

            if idinfo.get("aud") != target_client_id:
                return Response(
                    {
                        "success": False,
                        "message": "Invalid Google token audience.",
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            email = idinfo.get("email")
            if not email or not idinfo.get("email_verified", False):
                return Response(
                    {
                        "success": False,
                        "message": "Google account does not contain a verified email.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            given_name = idinfo.get("given_name", "")
            family_name = idinfo.get("family_name", "")

            user = User.objects.filter(email__iexact=email).first()

            if not user:
                base_username = re.sub(r"[^a-zA-Z0-9_]", "", email.split("@")[0])[:30] or "user"
                username = base_username
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{base_username}_{counter}"
                    counter += 1

                user = User.objects.create_user(
                    email=email,
                    username=username,
                    first_name=given_name,
                    last_name=family_name,
                    password=None,
                    role=User.USER,
                    is_active=True,
                    is_verified=True,
                )

            if not user.is_active or user.is_deleted:
                return Response(
                    {
                        "success": False,
                        "message": "This account is inactive.",
                    },
                    status=status.HTTP_403_FORBIDDEN,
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
                },
            })
            set_refresh_cookie(response, refresh)
            return response

        except Exception as exc:
            logger.warning("Google token verification failed: %s", exc)
            return Response(
                {
                    "success": False,
                    "message": "Invalid Google credential token. Please try again.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class ChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]
    throttle_scope = "auth"

    def post(self, request):
        user = request.user
        current_password = request.data.get("current_password")
        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not current_password or not new_password:
            return Response(
                {
                    "success": False,
                    "message": "Current password and new password are required.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not user.check_password(current_password):
            return Response(
                {
                    "success": False,
                    "message": "Current password is incorrect.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(new_password) < 8:
            return Response(
                {
                    "success": False,
                    "message": "New password must be at least 8 characters long.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if confirm_password and new_password != confirm_password:
            return Response(
                {
                    "success": False,
                    "message": "New passwords do not match.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save()

        return Response({
            "success": True,
            "message": "Password changed successfully.",
        })


class DeleteAccountView(APIView):

    permission_classes = [IsAuthenticated]
    throttle_scope = "auth"

    def post(self, request):
        user = request.user
        password = request.data.get("password")

        if user.has_usable_password():
            if not password:
                return Response(
                    {
                        "success": False,
                        "message": "Password confirmation is required.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if not user.check_password(password):
                return Response(
                    {
                        "success": False,
                        "message": "Password confirmation failed.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            confirm_flag = request.data.get("confirm") is True
            confirm_email = (request.data.get("email") or "").strip().lower()
            if not confirm_flag and confirm_email != user.email.lower():
                return Response(
                    {
                        "success": False,
                        "message": "Account confirmation is required.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        with transaction.atomic():
            user.is_active = False
            user.is_deleted = True
            user.save(update_fields=["is_active", "is_deleted", "modified_date"])

            for outstanding in OutstandingToken.objects.filter(user=user):
                BlacklistedToken.objects.get_or_create(token=outstanding)

            refresh_token = request.COOKIES.get(settings.AUTH_COOKIE_NAME)
            if refresh_token:
                try:
                    token = RefreshToken(refresh_token)
                    token.blacklist()
                except Exception:
                    pass

        response = Response({
            "success": True,
            "message": "Your account has been deactivated.",
        })
        clear_refresh_cookie(response)
        return response
