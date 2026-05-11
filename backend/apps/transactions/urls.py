from django.urls import path
from .views import OrderListCreate, LedgerList

urlpatterns = [
    path("orders/", OrderListCreate.as_view(), name="orders"),
    path("ledger/", LedgerList.as_view(),       name="ledger"),
]
