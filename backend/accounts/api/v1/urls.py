from django.urls import path

from .view import (
    SignupView,
    MeView,
    SecureLoginView,
    SecureRefreshView,
    SecureLogoutView,
    CSRFTokenView,
    GoogleAuthView,
    ChangePasswordView,
    DeleteAccountView,
)


urlpatterns = [

    path(
        "signup/",
        SignupView.as_view(),
        name="signup",
    ),

    path(
        "me/",
        MeView.as_view(),
        name="me",
    ),
    path(
        "login/",
        SecureLoginView.as_view(),
        name="secure-login"
    ),
    path(
        "google/",
        GoogleAuthView.as_view(),
        name="google-auth"
    ),
    path(
        "refresh/",
        SecureRefreshView.as_view(),
        name="secure-refresh"
    ),
    path(
        "logout/",
        SecureLogoutView.as_view(),
        name="secure-logout"
    ),
    path(
        "csrf/",
        CSRFTokenView.as_view(),
        name="csrf-token"
    ),
    path(
        "change-password/",
        ChangePasswordView.as_view(),
        name="change-password"
    ),
    path(
        "delete-account/",
        DeleteAccountView.as_view(),
        name="delete-account"
    ),
]