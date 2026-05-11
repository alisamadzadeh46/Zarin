from django.contrib import admin
from .models import GoldPrice


@admin.register(GoldPrice)
class GoldPriceAdmin(admin.ModelAdmin):
    list_display = ("created_at", "price_per_gram_18k", "price_per_gram_24k", "source")
    list_filter = ("source",)
    date_hierarchy = "created_at"
    readonly_fields = ("created_at", "updated_at")
