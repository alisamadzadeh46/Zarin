from decimal import Decimal
from django.db import models

from apps.common.models import TimestampedModel


class GoldPrice(TimestampedModel):
    """Single tick of gold price (USD cents per gram)."""

    class Source(models.TextChoices):
        MARKET   = "market",   "Market"
        FEED     = "feed",     "Live feed"
        INTERNAL = "internal", "Internal"

    price_per_gram_18k = models.DecimalField(
        "Price per gram 18k (USD cents)",
        max_digits=20, decimal_places=0,
    )
    price_per_gram_24k = models.DecimalField(
        "Price per gram 24k (USD cents)",
        max_digits=20, decimal_places=0, default=Decimal("0"),
    )
    source = models.CharField(max_length=16, choices=Source.choices, default=Source.INTERNAL)

    class Meta:
        verbose_name = "Gold price"
        verbose_name_plural = "Gold prices"
        indexes = [models.Index(fields=("-created_at",))]

    def __str__(self) -> str:
        return f"${self.price_per_gram_18k / 100:,.2f}/g @ {self.created_at:%Y-%m-%d %H:%M}"
