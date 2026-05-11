from rest_framework import serializers
from .models import Order, LedgerEntry


class OrderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ("side", "milligrams")

    def validate_milligrams(self, v):
        if v <= 0:
            raise serializers.ValidationError("Amount must be positive.")
        return v


class OrderSerializer(serializers.ModelSerializer):
    side_display = serializers.CharField(source="get_side_display", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = (
            "id", "side", "side_display", "status", "status_display",
            "milligrams", "cash_amount", "price_per_gram", "fee",
            "settled_at", "created_at",
        )
        read_only_fields = fields


class LedgerEntrySerializer(serializers.ModelSerializer):
    kind_display = serializers.CharField(source="get_kind_display", read_only=True)

    class Meta:
        model = LedgerEntry
        fields = (
            "id", "kind", "kind_display", "cash_delta", "gold_milligram_delta",
            "description", "created_at",
        )
        read_only_fields = fields
