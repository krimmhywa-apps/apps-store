# متجر عمرتوبيا — كود الموقع والتطبيقات

أرشيف كامل لمتجر التطبيقات اللي شغّال على https://karim-apps-store.pages.dev

النسخة دي اتعملت يوم ١٢ ديسمبر ٢٠٢٦، واتنزّلت من الموقع الحي نفسه (مش من ملفات مؤقتة). كل صفحة، وكل صورة، وكل كود جافاسكريبت، وكل صوت، وكل ملف APK موجود على الموقع، موجود هنا.

## اللي في الريبو

```
site/                 نسخة طبق الأصل من الموقع الحي، وهي اللي تتنشر
  index.html          الصفحة الرئيسية (عربي)
  en/                 النسخة الإنجليزية
  app/                صفحة تحميل لكل تطبيق (١٢ صفحة)
  kids/ qurani/ qarya/ pharaoh/ grill/ floodwall/ sandsort/ muslim/ stories/ puzzles/
                      كود كل تطبيق ولعبة كما بيشتغل في المتصفح
  icons/ shots/ brand/ صور المتجر والأيقونات
  files/              ملفات APK الصغيرة اللي المتجر بيوزعها مباشرة
  style.css robots.txt
tools/mirror-site.py  السكربت اللي نزّل النسخة دي من الموقع (لو احتجت تعيدها)
```

## التطبيقات والألعاب

| التطبيق | صفحة المتجر | الكود | APK |
| --- | --- | --- | --- |
| رفيق الجنة | /app/rafeeq/ | (APK فقط) | GitHub Releases، وسم v1.2 |
| قرآني | /app/qurani/ | site/qurani/ | Releases، وسم qurani-omartopia-v1.0.1 |
| أدوات المسلم | /app/muslim/ | site/muslim/ | site/files/muslim-tools-v1.2.apk |
| تعلّم والعب (أطفال) | /app/kids/ | site/kids/ | Releases، learnplay-1.1.0 |
| قصص الأنبياء للأطفال | /app/stories/ | site/stories/ | Releases، stories-1.1.0 |
| ألغاز | /app/puzzles/ | site/puzzles/ | site/files/alghaz-v1.2.apk |
| حبشتكانات | /app/taafisha/ | (صفحة فقط) | لا يوجد |
| بقاء الفرعون | /app/pharaoh/ | site/pharaoh/ | site/files/pharaoh-v1.1.apk |
| حصن الصحراء | /app/qarya/ | site/qarya/ | Releases، qarya-1.1.0 |
| مشويات القطب | /app/grill/ | site/grill/ | site/files/polargrill-v30.0.apk |
| جدار الطوفان | /app/floodwall/ | site/floodwall/ | site/files/floodwall-v1.3.apk |
| رمل ملوّن | /app/sandsort/ | site/sandsort/ | site/files/sandsort-v1.1.apk |

كود الألعاب والتطبيقات اللي في `site/` هو نفسه اللي جوه الـ APK، لأن الـ APK غلاف بيشغّل نفس الصفحات أوفلاين.

## إزاي تنشر

الموقع مستضاف على Cloudflare Pages، اسم المشروع `karim-apps-store`. الطريقة اللي تنشر بيها النسخة اللي في الريبو:

**الطريقة الأولى، من لوحة Cloudflare (الأسهل):**
1. افتح Cloudflare، حساب krimmhywa، قسم Workers & Pages، مشروع `karim-apps-store`.
2. اربط المشروع بالريبو ده: Settings، Build، Connect to Git، اختار `krimmhywa-apps/apps-store`، الفرع `main`.
3. Framework preset: None. Build command: سيبه فاضي. Build output directory: `site`.
4. احفظ. أي تعديل يترفع على `main` هيتنشر لوحده.

**الطريقة التانية، رفع مباشر من الجهاز:**
```
npx wrangler pages deploy site --project-name karim-apps-store
```
محتاج توكن Cloudflare صلاحية Pages:Edit، موجود في الفولت باسم `Cloudflare API token (Pages:Edit) - krimmhywa`. متحطش التوكن في الريبو.

**ملاحظة:** ربط المشروع بالريبو بيغيّر طريقة النشر الحالية، فالأفضل تعمله مرة واحدة وانتهى، وبعدها كل تعديل يطلع من هنا.

## الـ APK

ملفات APK الكبيرة (رفيق الجنة ٢٩٣ ميجا، وكل نسخ ١١ ديسمبر) موجودة في صفحة الإصدارات:
https://github.com/krimmhywa-apps/apps-store/releases

روابط التحميل في المتجر بتشاور على نفس الإصدارات دي. الملفات الصغيرة اللي المتجر بيوزعها مباشرة من موقعه موجودة كمان في `site/files/`.

## المفاتيح والتوقيع

مفيش أي مفتاح أو كلمة سر في الريبو، وده مقصود. مفاتيح توقيع التطبيقات محفوظة في الفولت:

- `OmarTopia APK upload keystore`
- `OmarTopia app signing key (com.abuomar.app)`
- `qurani-keystore`

من غير المفاتيح دي مينفعش تعمل تحديث لأي تطبيق منشور، لأن أندرويد بيرفض التحديث لو التوقيع مختلف. لازم تفضل في مكان آمن ومتحفظش في جيت هب أبداً.

## اللي ناقص ومش موجود

دي حاجات كانت مطلوبة في المتجر لكن مش موجودة على الموقع الحي وقت الأرشيف، فمش ممكن تتحفظ منه:

1. **٧ ملفات صوت في تطبيق الأطفال** مكتوبين في قايمة الأوفلاين بس بيرجعوا 404: `a-6.mp3`, `c-4.mp3`, `c-5.mp3`, `l-0.mp3`, `l-25.mp3`, `n-8.mp3`, `q-c-8.mp3`. ده معناه إن التحميل الأوفلاين للتطبيق ممكن يفشل.
2. **أصوات الأذان في تطبيق قرآني**: `audio/adhan-aaqib.mp3`, `audio/adhan-doha-dhuhr.mp3`, `audio/adhan-doha-maghrib.mp3` و`voices/index.json` كلهم 404.
3. **صور ناقصة**: `qarya/art/worldmap.jpg` و`app/qurani/shots/1-home.png` و`icons/taafisha-512.png`.
4. **ملفات `_headers` و`_redirects`**: Cloudflare مش بيقدمها للزوار، فمش ممكن تنزيلها من الموقع الحي.
5. **كود مشاريع الأندرويد** (ملفات بناء الـ APK نفسها) مش موجود على الموقع. اللي محفوظ هو صفحات الويب اللي جوه الـ APK، مش مشروع أندرويد كامل.

## إزاي الأرشيف اتعمل

`tools/mirror-site.py` بيقرأ `sitemap.xml` وكل اللينكات والملفات اللي بتشاور عليها الصفحات وقوايم الأوفلاين في `sw.js`، وينزّل كل حاجة بنفس شكل المسارات. عشان تحدّث النسخة، شغّله تاني وهو بينزّل الجديد بس.
