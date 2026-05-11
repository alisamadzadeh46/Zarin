from django.contrib import admin
from .models import Order, LedgerEntry


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "side", "milligrams", "cash_amount", "fee", "status", "created_at")
    list_filter = ("side", "status")
    search_fields = ("user__email",)
    date_hierarchy = "created_at"
    readonly_fields = ("created_at", "updated_at", "settled_at")


@admin.register(LedgerEntry)
class LedgerEntryAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "kind", "cash_delta", "gold_milligram_delta", "created_at")
    list_filter = ("kind",)
    search_fields = ("user__email", "description")
    date_hierarchy = "created_at"
    readonly_fields = ("created_at", "updated_at")
