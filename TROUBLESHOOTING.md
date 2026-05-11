# Troubleshooting / رفع مشکلات

## 1. `celery_beat: pip install ... did not complete successfully: exit code: 1`

### علت
Pin روی `kombu==5.4.2` با `celery>=5.5` ناسازگار است.
Celery 5.5+ به‌صراحت `kombu>=5.5.0` نیاز دارد، پس pip نمی‌تواند مجموعه نسخه‌ها را resolve کند.

### راه‌حل
فایل `backend/requirements.txt` به‌روزرسانی شده است:

* pin روی `kombu` کاملاً حذف شد — اجازه می‌دهیم Celery خودش نسخهٔ سازگار را انتخاب کند.
* پکیج اضافی `daphne` حذف شد (با `uvicorn` تداخل ساختاری دارد و در stack ما استفاده نمی‌شود).
* `django-extensions` به‌خاطر pin سخت‌گیرانه‌اش حذف شد.
* بقیهٔ pinهای دقیق به محدوده‌های سازگار (`>=X,<Y`) تبدیل شدند تا pip‌ راحت‌تر resolve کند.

### دستورات بازسازی

```bash
# 1) همه چیز را خاموش و حجم‌ها را پاک کنید (داده‌ها از بین می‌روند)
docker compose down -v

# 2) کش builderها و ایمیج‌های قبلی را پاک کنید
docker compose build --no-cache backend

# 3) همه را بالا بیاورید
docker compose up -d

# 4) لاگ‌ها را ببینید
docker compose logs -f backend celery_worker celery_beat
```

اگر فقط می‌خواهید بدون پاک‌کردن داده‌ها، ایمیج backend را بازسازی کنید:

```bash
docker compose build --no-cache backend
docker compose up -d --force-recreate backend celery_worker celery_beat flower
```

---

## 2. `relation "django_celery_beat_periodictask" does not exist`

این یعنی migrations اجرا نشده. در راه‌اندازی اول، entrypoint backend خودش
`makemigrations` و `migrate` را اجرا می‌کند، پس کافی‌ست منتظر بمانید
(۲۰–۳۰ ثانیه). برای تشخیص:

```bash
docker compose logs backend | grep -i migrat
```

اگر خطا داشت:

```bash
docker compose exec backend python manage.py makemigrations
docker compose exec backend python manage.py migrate
```

---

## 3. `psycopg.OperationalError: connection ... refused`

Postgres هنوز آماده نیست. `depends_on` در docker-compose با `service_healthy`
مشکل را حل می‌کند، اما در رایانه‌های آهسته ممکن است backend پیش از Postgres اجرا شود.
کافی‌ست `docker compose up -d` را دوباره اجرا کنید — کانتینر backend خودش restart می‌خورد.

---

## 4. WebSocket connection failed (`/ws/gold/price/`)

* مطمئن شوید سرویس `redis` سالم است:
  `docker compose ps redis`
* اگر از Nginx استفاده می‌کنید، آدرس فرانت `VITE_WS_URL=ws://localhost/ws` تنظیم شود.
* اگر مستقیم به backend می‌زنید، `VITE_WS_URL=ws://localhost:8000/ws`.

---

## 5. `Permission denied: '/app/staticfiles'`

اگر این خطا را در لاگ backend دیدید:

```bash
docker compose exec backend chmod -R 755 /app/staticfiles /app/media
```

---

## 6. اولین قیمت طلا کجاست؟

Celery Beat هر ۳۰ ثانیه قیمت تولید می‌کند. اولین تیک حدود ۳۰ ثانیه پس از
بالا آمدن `celery_beat` تولید می‌شود. اگر دیر می‌آید:

```bash
docker compose logs celery_beat | tail
docker compose logs celery_worker | grep gold
```

برای تولید فوری یک تیک:

```bash
docker compose exec backend python manage.py shell -c \
  "from apps.gold.tasks import fetch_live_gold_price; fetch_live_gold_price.delay()"
```
