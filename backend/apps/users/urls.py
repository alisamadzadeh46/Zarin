from django.urls import path
from .views import RegisterView, MeView, my_wallet

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("me/",       MeView.as_view(),       name="me"),
    path("wallet/",   my_wallet,              name="wallet"),
]
