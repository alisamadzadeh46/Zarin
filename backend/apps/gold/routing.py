from django.urls import re_path
from .consumers import GoldPriceConsumer

websocket_urlpatterns = [
    re_path(r"^ws/gold/price/?$", GoldPriceConsumer.as_asgi()),
]
