from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenBlacklistView,
)

from apps.users.views import EmailTokenObtainPairView

api_v1 = [
    # Auth
    path("auth/login/",   EmailTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", TokenRefreshView.as_view(),         name="token_refresh"),
    path("auth/logout/",  TokenBlacklistView.as_view(),       name="token_blacklist"),
    # Apps
    path("users/",        include("apps.users.urls")),
    path("gold/",         include("apps.gold.urls")),
    path("transactions/", include("apps.transactions.urls")),
]

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include(api_v1)),
    # OpenAPI schema + UI
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/",   SpectacularSwaggerView.as_view(url_name="schema")),
    path("api/redoc/",  SpectacularRedocView.as_view(url_name="schema")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
