from django.urls import path
from .views import GoldPriceLatest, GoldPriceHistory, calculator

urlpatterns = [
    path("price/",        GoldPriceLatest.as_view(),  name="gold-latest"),
    path("price/history/", GoldPriceHistory.as_view(), name="gold-history"),
    path("calculator/",   calculator,                  name="gold-calculator"),
]
