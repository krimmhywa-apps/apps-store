# لوجو التطبيق — ملف واحد

الملف الوحيد اللي بيتغير هو: **brand/logo.png** (مربع، ١٠٢٤×١٠٢٤ أو أكبر، PNG بخلفية شفافة).

بعد ما تحط الملف، شغّل من جوه مجلد التطبيق:

    python3 tools/make-icons.py

بيعيد بناء كل حاجة لوحده:
- icons/icon-192.png و icons/icon-512.png
- icons/icon-maskable-512.png (خلفية تيل + اللوجو في النص)
- icons/apple-touch-icon.png
- splash/splash-*.png (صور بداية آيفون)
- brand/logo-header.png (اللي بيظهر في شريط العنوان وفي «عن التطبيق»)

مفيش أي مكان تاني في الكود فيه لوجو.
