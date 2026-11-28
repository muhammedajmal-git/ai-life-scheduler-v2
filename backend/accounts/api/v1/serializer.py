from rest_framework import serializers
from accounts.models import User


class SignupSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    confirm_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    phone = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=15
    )

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "username",
            "email",
            "phone",
            "profile_photo",
            "password",
            "confirm_password",
        ]

    def validate(self, attrs):

        password = attrs.get("password")
        confirm_password = attrs.get("confirm_password")

        if password != confirm_password:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):

        validated_data.pop("confirm_password", None)

        password = validated_data.pop("password")
        email = validated_data.pop("email")

        user = User.objects.create_user(
            email=email,
            password=password,
            role=User.USER,
            **validated_data
        )

        return user


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "username",
            "email",
            "phone",
            "profile_photo",
            "role",
            "is_verified",
            "date_joined",
        ]

        read_only_fields = [
            "id",
            "role",
            "is_verified",
            "date_joined",
        ]