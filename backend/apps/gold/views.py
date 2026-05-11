from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.cache import cache

from .models import GoldPrice
from .serializers import GoldPriceSerializer


class GoldPriceLatest(APIView):
    """Latest gold price — returns 200 with null payload when no price exists yet."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cached = cache.get("gold:latest")
        if cached:
            return Response(GoldPriceSerializer(cached).data)
        obj = GoldPrice.objects.first()
        if not obj:
            return Response(None)  # Frontend treats null as "waiting for first tick"
        cache.set("gold:latest", obj, 30)
        return Response(GoldPriceSerializer(obj).data)


class GoldPriceHistory(generics.ListAPIView):
    """Recent price history for chart."""
    serializer_class = GoldPriceSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        return GoldPrice.objects.all()[:200]


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def calculator(request):
    """?grams=1.5  or  ?cents=15000  — convert between gold and cash."""
    latest = GoldPrice.objects.first()
    if not latest:
        return Response({"detail": "no price yet"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    price18 = float(latest.price_per_gram_18k)  # cents per gram
    if (g := request.query_params.get("grams")):
        try:
            grams = float(g)
            cents = round(grams * price18)
            return Response({"grams": grams, "cents": cents})
        except ValueError:
            return Response({"detail": "grams must be a number"}, status=400)

    if (c := request.query_params.get("cents")):
        try:
            cents = float(c)
            grams = cents / price18
            return Response({"cents": int(cents), "grams": round(grams, 3)})
        except ValueError:
            return Response({"detail": "cents must be a number"}, status=400)

    return Response({"detail": "pass ?grams= or ?cents="}, status=400)
