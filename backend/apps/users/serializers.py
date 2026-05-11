from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model

from .models import Wallet

User = get_user_model()


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Login with email + password (overrides default username field)."""
    username_field = User.USERNAME_FIELD


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            "id", "email", "phone", "first_name", "last_name", "full_name",
            "is_email_verified", "is_kyc_verified",
            "referral_code", "date_joined",
        )
        read_only_fields = (
            "id", "is_email_verified", "is_kyc_verified",
            "referral_code", "date_joined",
        )

    def get_full_name(self, obj) -> str:
        full = f"{obj.first_name} {obj.last_name}".strip()
        return full or obj.email


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8, required=False)

    class Meta:
        model = User
        fields = ("email", "password", "password_confirm",
                  "first_name", "last_name", "phone")

    def validate(self, attrs):
        confirm = attrs.pop("password_confirm", None)
        if confirm is not None and confirm != attrs.get("password"):
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated):
        user = User.objects.create_user(**validated)
        Wallet.objects.create(user=user)
        return user


class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ("cash_balance", "gold_milligrams", "is_locked", "updated_at")
        read_only_fields = fields
