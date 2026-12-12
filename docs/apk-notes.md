# شكل الـ APK بتاع المتجر

كل تطبيقات المتجر ملفوفة بنفس الطريقة: غلاف أندرويد جواه ملفات الويب بتاعة التطبيق. مفيش مشروع أندرويد محفوظ، بس الغلاف بسيط وممكن يتعاد.

## اللي جوه الـ APK

```
AndroidManifest.xml            اسم الحزمة ورقم الإصدار
classes.dex                    كود الغلاف (WebView بيفتح الملفات المحلية)
res/mipmap-*/ic_launcher.png   أيقونة التطبيق
assets/www/                    ملفات التطبيق نفسها = نفس مجلد site/<app>/
META-INF/OMARTOPI.*            توقيع التطبيق
```

نسخ ١١ ديسمبر (`apks-2026-12-11`) فيها كمان مكتبات إعلانات جوجل (`com.google.android.gms.ads`) ومكتبة فواتير جوجل، يعني الغلاف اتطور لنسخة بتعرض إعلانات. النسخ القديمة (اللي في `site/files/`) غلاف ويب بسيط من غير إعلانات.

## أسماء الحزمة

الأسماء دي متأكدين منها من داخل الملفات:

- `com.omartopia.qurani` (قرآني)
- `omartopia.pharaoh` (بقاء الفرعون)
- `omartopia.puzzles` (ألغاز)

باقي التطبيقات نفس النمط لكن لازم تتقرا من `AndroidManifest.xml` بتاع كل ملف قبل أي بناء جديد. القاعدة المهمة: اسم الحزمة مايتغيرش، لو اتغير أندرويد هيعتبره تطبيق تاني ومش هيعمل تحديث للمستخدمين الحاليين.

## اللي لازم يتوفر للبناء

1. **مفتاح التوقيع**، في الفولت ومش في الريبو:
   - `OmarTopia APK upload keystore`
   - `OmarTopia app signing key (com.abuomar.app)`
   - `qurani-keystore`
2. **مشروع الغلاف**. نشاط واحد بيفتح `file:///android_asset/www/index.html` في WebView مع تفعيل الجافاسكريبت والتخزين المحلي. لو عايزين إعلانات، بيتضاف AdMob في نفس الغلاف.
3. **مجلد `assets/www/`**، وده بيتجاب من `site/<app>/` في الريبو ده زي ما هو.

## ملفات APK الموجودة

| التطبيق | الملف | مكانه |
| --- | --- | --- |
| رفيق الجنة | rafiq-aljanna-v1.2.apk (٢٩٣ ميجا) | Releases، وسم v1.2 |
| قرآني | 3-qurani-1.0.0-omartopia.apk | Releases، وسم qurani-omartopia-v1.0.0 |
| أدوات المسلم | muslim-tools-v1.2.apk و muslimtools-1.1.0.apk | site/files/ و Releases |
| تعلّم والعب | learnplay-1.1.0.apk | Releases، وسم apks-2026-12-11 |
| قصص الأنبياء | stories-1.1.0.apk | Releases، نفس الوسم |
| ألغاز | alghaz-v1.2.apk و puzzles-1.1.0.apk | site/files/ و Releases |
| بقاء الفرعون | pharaoh-v1.1.apk و pharaoh-1.1.0.apk | site/files/ و Releases |
| حصن الصحراء | qarya-1.1.0.apk | Releases |
| مشويات القطب | polargrill-v30.0.apk و polargrill-1.1.0.apk | site/files/ و Releases |
| جدار الطوفان | floodwall-v1.3.apk و floodwall-1.1.0.apk | site/files/ و Releases |
| رمل ملوّن | sandsort-v1.1.apk و sandsort-1.1.0.apk | site/files/ و Releases |

نسخ ١١ ديسمبر هي أحدث نسخة كاملة من كل تطبيق. أي نسخة قديمة في `site/files/` لسه شغالة كرابط تحميل مباشر من الموقع.
