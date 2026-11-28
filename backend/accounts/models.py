from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager


class UserManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email address is required")

        email = self.normalize_email(email)

        user = self.model(
            email=email,
            **extra_fields
        )

        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(self, email, password=None, **extra_fields):

        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("role", User.ADMIN)

        return self.create_user(
            email,
            password,
            **extra_fields
        )


class User(AbstractBaseUser, PermissionsMixin):

    # -------------------------
    # Basic Information
    # -------------------------

    first_name = models.CharField(max_length=50)

    last_name = models.CharField(max_length=50)

    username = models.CharField(
        max_length=50,
        unique=True
    )

    email = models.EmailField(
        max_length=100,
        unique=True
    )

    phone = models.CharField(
        max_length=15,
        blank=True,
        null=True
    )
    profile_photo = models.ImageField(
        upload_to="profile_photos/",
        default="profile_photos/default.png",
        blank=True,
        null=True
    )

    # -------------------------
    # Role
    # -------------------------

    ADMIN = 1
    USER = 2
    STAFF = 3

    ROLE_CHOICES = (
        (ADMIN, "Admin"),
        (USER, "User"),
        (STAFF, "Staff"),
    )

    role = models.PositiveSmallIntegerField(
        choices=ROLE_CHOICES,
        default=USER
    )

    # -------------------------
    # Account Status
    # -------------------------

    is_verified = models.BooleanField(
        default=False
    )

    is_active = models.BooleanField(
        default=True
    )

    is_staff = models.BooleanField(
        default=False
    )

    is_deleted = models.BooleanField(
        default=False
    )

    # -------------------------
    # Dates
    # -------------------------

    date_joined = models.DateTimeField(
        auto_now_add=True
    )

    modified_date = models.DateTimeField(
        auto_now=True
    )

    # -------------------------
    # Authentication
    # -------------------------

    USERNAME_FIELD = "email"

    REQUIRED_FIELDS = [
        "username",
        "first_name",
        "last_name",
    ]

    objects = UserManager()

    def __str__(self):
        return self.email