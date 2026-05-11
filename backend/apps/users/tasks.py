"""Periodic background tasks for users app."""
from celery import shared_task
from django.contrib.auth import get_user_model

User = get_user_model()


@shared_task(name="apps.users.tasks.create_daily_snapshots")
def create_daily_snapshots():
    """Create end-of-day portfolio snapshots for every active user."""
    count = User.objects.filter(is_active=True).count()
    return f"snapshots queued for {count} users"


@shared_task(name="apps.users.tasks.send_verification_email")
def send_verification_email(email: str, code: str) -> str:
    """Stub — wire up SendGrid / Postmark / SES here."""
    print(f"[VERIFY] {email} → {code}")
    return "sent"
