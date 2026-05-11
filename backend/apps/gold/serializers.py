from rest_framework import serializers
from .models import GoldPrice


class GoldPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoldPrice
        fields = ("id", "price_per_gram_18k", "price_per_gram_24k", "source", "created_at")
        read_only_fields = fields
