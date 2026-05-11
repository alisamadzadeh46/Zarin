"""Async tasks for transactions: notifications, settlement sweep."""
from celery import shared_task
from .models import Order


@shared_task(name="apps.transactions.tasks.notify_order_settled")
def notify_order_settled(order_id: int) -> str:
    """Send email / push notification — wire up provider here."""
    try:
        order = Order.objects.select_related("user").get(pk=order_id)
    except Order.DoesNotExist:
        return f"order {order_id} not found"
    msg = (
        f"{order.get_side_display()} order for {order.milligrams} mg of gold "
        f"settled at ${int(order.cash_amount) / 100:,.2f}."
    )
    print(f"[NOTIFY] → {order.user.email}: {msg}")
    return "ok"


@shared_task(name="apps.transactions.tasks.settle_pending_orders")
def settle_pending_orders() -> str:
    """Sweep any orders stuck in PENDING (e.g. async payment gateway)."""
    pending = Order.objects.filter(status=Order.Status.PENDING)
    return f"checked {pending.count()} pending orders"
