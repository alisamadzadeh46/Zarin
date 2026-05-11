"""Celery application bootstrap."""
import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("zarrin")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

# Periodic tasks (also editable from admin via django-celery-beat)
app.conf.beat_schedule = {
    "fetch-gold-prices-every-60s": {
        "task": "apps.gold.tasks.fetch_live_gold_price",
        "schedule": 60.0,
        "options": {"queue": "gold_prices"},
    },
    "settle-pending-orders": {
        "task": "apps.transactions.tasks.settle_pending_orders",
        "schedule": crontab(minute="*/5"),
    },
    "daily-portfolio-snapshot": {
        "task": "apps.users.tasks.create_daily_snapshots",
        "schedule": crontab(hour=23, minute=55),
    },
}


@app.task(bind=True)
def debug_task(self):  # pragma: no cover
    print(f"Request: {self.request!r}")
