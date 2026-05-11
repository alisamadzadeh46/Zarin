"""User model — email-first authentication."""
from decimal import Decimal
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models

from apps.common.models import TimestampedModel


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        extra.setdefault("is_active", True)
        if extra.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True")
        if extra.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True")
        return self._create_user(email, password, **extra)


class User(AbstractUser):
    """Email-first user. `username` field removed."""

    username = None
    email = models.EmailField("Email", unique=True, db_index=True)
    phone = models.CharField("Phone", max_length=20, blank=True, default="")
    first_name = models.CharField("First name", max_length=80, blank=True)
    last_name = models.CharField("Last name", max_length=80, blank=True)
    is_email_verified = models.BooleanField("Email verified", default=False)
    is_kyc_verified = models.BooleanField("KYC verified", default=False)
    referral_code = models.CharField(max_length=12, blank=True, db_index=True)
    referred_by = models.ForeignKey(
        "self", null=True, blank=True, on_delete=models.SET_NULL,
        related_name="referrals",
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    objects = UserManager()

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"
        ordering = ("-date_joined",)

    def __str__(self) -> str:
        return self.email


class Wallet(TimestampedModel):
    """Per-user wallet — integer balances to avoid float drift."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="wallet")
    cash_balance = models.DecimalField(
        "Cash balance (USD cents)", max_digits=20, decimal_places=0,
        default=Decimal("0"),
    )
    gold_milligrams = models.DecimalField(
        "Gold balance (milligrams)", max_digits=20, decimal_places=3,
        default=Decimal("0"),
    )
    is_locked = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Wallet"
        verbose_name_plural = "Wallets"

    def __str__(self) -> str:
        return f"Wallet of {self.user.email}"
