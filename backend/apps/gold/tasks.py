"""
Live gold-price fetcher.

Strategy:
1. Try `goldprice.org` (no key, JSON, updated ~every minute).
2. Fall back to `stooq.com` CSV (no key, very reliable).
3. If all networks fail, jitter the last DB price ±0.1% to keep ticking.

Prices are stored as USD cents per gram (integer-friendly).
1 troy ounce = 31.1034768 grams.
18k gold = 24k × 0.750.
"""
import logging
import random
from decimal import Decimal

import requests
from celery import shared_task
from django.core.cache import cache
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

from .models import GoldPrice

logger = logging.getLogger(__name__)
TROY_OZ_GRAMS = Decimal("31.1034768")


# ─── Source 1: goldprice.org ──────────────────────────────
def _fetch_from_goldprice_org() -> Decimal | None:
    """Returns USD price per troy ounce of 24k gold, or None on failure."""
    try:
        r = requests.get(
            "https://data-asg.goldprice.org/dbXRates/USD",
            headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"},
            timeout=8,
        )
        r.raise_for_status()
        data = r.json()
        items = data.get("items") or []
        if not items:
            return None
        xau = items[0].get("xauPrice")
        if xau and xau > 0:
            return Decimal(str(xau))
    except Exception as e:
        logger.warning("goldprice.org fetch failed: %s", e)
    return None


# ─── Source 2: stooq.com ──────────────────────────────────
def _fetch_from_stooq() -> Decimal | None:
    """Stooq CSV format: Symbol,Date,Time,Close"""
    try:
        r = requests.get(
            "https://stooq.com/q/l/?s=xauusd&f=sd2t2c&h&e=csv",
            headers={"User-Agent": "Mozilla/5.0"},
            timeout=8,
        )
        r.raise_for_status()
        lines = r.text.strip().splitlines()
        if len(lines) < 2:
            return None
        fields = lines[1].split(",")
        close = fields[-1].strip()
        if close and close != "N/D":
            return Decimal(close)
    except Exception as e:
        logger.warning("stooq fetch failed: %s", e)
    return None


# ─── Source 3: graceful fallback ──────────────────────────
def _fallback_jitter() -> Decimal | None:
    """Use last DB price ± small noise to keep the UI alive when APIs are blocked."""
    latest = GoldPrice.objects.first()
    if not latest:
        # Cold start with no internet: seed at a plausible value.
        return Decimal("7500")  # cents/g for 18k (~$75/g)
    # Re-use last 18k price directly (we already converted)
    last = Decimal(latest.price_per_gram_18k)
    delta = last * Decimal(str(random.uniform(-0.001, 0.001)))
    return (last + delta).quantize(Decimal("1"))


# ─── Conversion helpers ───────────────────────────────────
def _ounce_to_per_gram_18k_cents(ounce_usd: Decimal) -> Decimal:
    """24k USD/oz  →  18k USD-cents/g"""
    per_gram_24k = ounce_usd / TROY_OZ_GRAMS               # USD per gram 24k
    per_gram_18k = per_gram_24k * Decimal("0.750")          # 18k purity
    return (per_gram_18k * Decimal("100")).quantize(Decimal("1"))  # cents


# ─── Main Celery task ─────────────────────────────────────
@shared_task(name="apps.gold.tasks.fetch_live_gold_price", bind=True, max_retries=2)
def fetch_live_gold_price(self):
    """Fetch latest gold price, persist, broadcast."""
    # Try real sources first
    ounce_usd = _fetch_from_goldprice_org() or _fetch_from_stooq()

    if ounce_usd:
        new18 = _ounce_to_per_gram_18k_cents(ounce_usd)
        new24 = (ounce_usd / TROY_OZ_GRAMS * Decimal("100")).quantize(Decimal("1"))
        source = GoldPrice.Source.FEED
        logger.info("Real gold price fetched: $%s/oz", ounce_usd)
    else:
        # Both APIs unreachable — graceful fallback
        new18 = _fallback_jitter()
        new24 = (new18 / Decimal("0.750")).quantize(Decimal("1"))
        source = GoldPrice.Source.INTERNAL
        logger.warning("APIs unreachable, using fallback price")

    obj = GoldPrice.objects.create(
        price_per_gram_18k=new18,
        price_per_gram_24k=new24,
        source=source,
    )
    cache.set("gold:latest", obj, 120)

    # Broadcast via WebSocket so all connected browsers update without refresh
    layer = get_channel_layer()
    async_to_sync(layer.group_send)(
        "gold_prices",
        {
            "type": "price.tick",
            "data": {
                "id":     obj.id,
                "p18":    int(new18),
                "p24":    int(new24),
                "ts":     obj.created_at.isoformat(),
                "source": source,
            },
        },
    )
    return f"${new18 / 100:,.2f}/g 18k (source={source})"
