from decimal import Decimal
from django.db import transaction as db_tx
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from apps.users.models import Wallet
from apps.gold.models import GoldPrice

from .models import Order, LedgerEntry
from .serializers import (
    OrderCreateSerializer, OrderSerializer, LedgerEntrySerializer,
)
from .tasks import notify_order_settled

FEE_RATE = Decimal("0.005")  # 0.5%


class OrderListCreate(generics.ListCreateAPIView):
    """List user's orders or place a new one."""
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        return OrderCreateSerializer if self.request.method == "POST" else OrderSerializer

    def create(self, request, *args, **kwargs):
        ser = OrderCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        side = ser.validated_data["side"]
        mg = Decimal(ser.validated_data["milligrams"])
        grams = mg / Decimal("1000")

        latest = GoldPrice.objects.first()
        if not latest:
            raise ValidationError("Live price unavailable.")
        price = Decimal(latest.price_per_gram_18k)
        cash_amount = (grams * price).quantize(Decimal("1"))
        fee = (cash_amount * FEE_RATE).quantize(Decimal("1"))

        with db_tx.atomic():
            wallet = Wallet.objects.select_for_update().get(user=request.user)
            if wallet.is_locked:
                raise ValidationError("Wallet is locked.")

            if side == Order.Side.BUY:
                total = cash_amount + fee
                if wallet.cash_balance < total:
                    raise ValidationError("Insufficient cash balance.")
                wallet.cash_balance -= total
                wallet.gold_milligrams += mg
            else:  # SELL
                if wallet.gold_milligrams < mg:
                    raise ValidationError("Insufficient gold balance.")
                wallet.gold_milligrams -= mg
                wallet.cash_balance += cash_amount - fee

            wallet.save()
            order = Order.objects.create(
                user=request.user, side=side, status=Order.Status.SETTLED,
                milligrams=mg, cash_amount=cash_amount,
                price_per_gram=price, fee=fee,
                settled_at=timezone.now(),
            )

            LedgerEntry.objects.create(
                user=request.user, order=order,
                kind=LedgerEntry.Kind.BUY if side == "buy" else LedgerEntry.Kind.SELL,
                cash_delta=-(cash_amount) if side == "buy" else (cash_amount - fee),
                gold_milligram_delta=mg if side == "buy" else -mg,
                description=f"{order.get_side_display()} order #{order.id}",
            )
            LedgerEntry.objects.create(
                user=request.user, order=order, kind=LedgerEntry.Kind.FEE,
                cash_delta=-fee, description=f"Fee for order #{order.id}",
            )

        notify_order_settled.delay(order.id)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class LedgerList(generics.ListAPIView):
    serializer_class = LedgerEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LedgerEntry.objects.filter(user=self.request.user)
