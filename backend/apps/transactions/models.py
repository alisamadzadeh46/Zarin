"""Trade orders and double-entry ledger."""
from decimal import Decimal
from django.db import models
from django.conf import settings

from apps.common.models import TimestampedModel


class Order(TimestampedModel):
    """A buy / sell order against the platform."""

    class Side(models.TextChoices):
        BUY  = "buy",  "Buy"
        SELL = "sell", "Sell"

    class Status(models.TextChoices):
        PENDING   = "pending",   "Pending"
        SETTLED   = "settled",   "Settled"
        CANCELLED = "cancelled", "Cancelled"
        FAILED    = "failed",    "Failed"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders")
    side = models.CharField(max_length=4, choices=Side.choices)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING, db_index=True)

    milligrams      = models.DecimalField("Gold (mg)",        max_digits=20, decimal_places=3)
    cash_amount     = models.DecimalField("Cash amount",      max_digits=20, decimal_places=0)
    price_per_gram  = models.DecimalField("Price per gram",   max_digits=20, decimal_places=0)
    fee             = models.DecimalField("Fee",              max_digits=20, decimal_places=0, default=Decimal("0"))

    settled_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Order"
        verbose_name_plural = "Orders"

    def __str__(self) -> str:
        return f"{self.get_side_display()} {self.milligrams} mg @ {self.created_at:%Y-%m-%d %H:%M}"


class LedgerEntry(TimestampedModel):
    """Double-entry ledger record."""

    class Kind(models.TextChoices):
        DEPOSIT     = "deposit",     "Deposit"
        WITHDRAWAL  = "withdrawal",  "Withdrawal"
        BUY         = "buy",         "Buy gold"
        SELL        = "sell",        "Sell gold"
        FEE         = "fee",         "Fee"
        TRANSFER    = "transfer",    "Transfer"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="ledger_entries")
    kind = models.CharField(max_length=16, choices=Kind.choices, db_index=True)

    cash_delta           = models.DecimalField(max_digits=20, decimal_places=0, default=Decimal("0"))
    gold_milligram_delta = models.DecimalField(max_digits=20, decimal_places=3, default=Decimal("0"))

    order = models.ForeignKey(Order, null=True, blank=True, on_delete=models.SET_NULL, related_name="ledger")
    description = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name = "Ledger entry"
        verbose_name_plural = "Ledger entries"

    def __str__(self) -> str:
        return f"{self.user} | {self.get_kind_display()}"
