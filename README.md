# متجر عمرتوبيا — كود الموقع والتطبيقات

أرشيف كامل لمتجر التطبيقات اللي شغّال على https://karim-apps-store.pages.dev

النسخة دي اتعملت يوم ١٢ ديسمبر ٢٠٢٦، واتنزّلت من الموقع الحي نفسه، وبعدها اتقارنت بمحتويات ملفات الـ APK عشان نلحق أي حاجة ناقصة. كل صفحة، وكل صورة، وكل كود جافاسكريبت، وكل صوت، وكل ملف APK موجود على الموقع، موجود هنا.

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
docs/apk-notes.md     شكل الـ APK، أسماء الحزم، واللي لازم يتوفر للبناء
```

## التطبيقات والألعاب

| التطبيق | صفحة المتجر | الكود | APK |
| --- | --- | --- | --- |
| رفيق الجنة | /app/rafeeq/ | (APK فقط) | GitHub Releases، وسم v1.2 |
| قرآني | /app/qurani/ | site/qurani/ | Releases، وسم qurani-omartopia-v1.0.0 |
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

روابط التحميل في المتجر بتشاور على نفس الإصدارات دي. الملفات الصغيرة اللي المتجر بيوزعها مباشرة من موقعه موجودة كمان في `site/files/`. التفاصيل الكاملة في `docs/apk-notes.md`.

## المفاتيح والتوقيع

مفيش أي مفتاح أو كلمة سر في الريبو، وده مقصود. مفاتيح توقيع التطبيقات محفوظة في الفولت:

- `OmarTopia APK upload keystore`
- `OmarTopia app signing key (com.abuomar.app)`
- `qurani-keystore`

من غير المفاتيح دي مينفعش تعمل تحديث لأي تطبيق منشور، لأن أندرويد بيرفض التحديث لو التوقيع مختلف. لازم تفضل في مكان آمن ومتتحفظش في جيت هب أبداً.

## اللي ناقص ومش موجود

دي حاجات كانت مطلوبة في المتجر ومرجعتش من الموقع الحي. لقيناها بمقارنة نسخة الموقع بمحتويات ١٠ ملفات APK.

**اتعوّض من الـ APK** (موجود في الريبو دلوقتي، بس مش على الموقع الحي):

- أصوات الأذان في تطبيق قرآني: `audio/adhan-aaqib.mp3`, `audio/adhan-doha-dhuhr.mp3`, `audio/adhan-doha-maghrib.mp3`.
- شعار `qurani/brand/logo.png` و`qurani/data/tanzil-uthmani.txt` و`qurani/README.md`.
- صوت `kids/audio/a-6.mp3`.
- خريطة `qarya/art/worldmap.jpg` و`qarya/sw.js`.

**اتعوّض من الموقع نفسه**: صور وحدات حصن الصحراء `qarya/art/units/*.webp` (٨ صور)، ومجسمات ثلاثية الأبعاد في `pharaoh/models/*.glb` (٤ ملفات). كانت شغالة على الموقع بس السكربت الأول ماوصلهاش.

**لسه ناقص فعلاً** (مش موجود على الموقع ولا في أي APK):

- ٦ أصوات في تطبيق الأطفال: `c-4.mp3`, `c-5.mp3`, `l-0.mp3`, `l-25.mp3`, `n-8.mp3`, `q-c-8.mp3`. مكتوبة في قايمة الأوفلاين في `kids/sw.js`، وبما إنها 404 فالتحميل الأوفلاين للتطبيق ممكن يفشل. محتاجة تتسجل من جديد أو تتشال من القايمة.
- أيقونة `icons/taafisha-512.png` وصورة `app/qurani/shots/1-home.png` (404).
- ملفات `_headers` و`_redirects`: Cloudflare مش بيقدمها للزوار، فمش ممكن تنزيلها من الموقع الحي.
- مشروع بناء الأندرويد الكامل للـ APK: مش موجود، بس شكل الغلاف موصوف في `docs/apk-notes.md` ومفاتيح التوقيع في الفولت.

## إزاي الأرشيف اتعمل

`tools/mirror-site.py` بيقرأ `sitemap.xml` وكل اللينكات والملفات اللي بتشاور عليها الصفحات وقوايم الأوفلاين في `sw.js`، وينزّل كل حاجة بنفس شكل المسارات. بعد كده قارنّا كل تطبيق بمحتويات الـ APK بتاعه، ونزّلنا اللي كان ناقص من الموقع أو استخرجناه من الـ APK. عشان تحدّث النسخة، شغّل السكربت تاني وهو بينزّل الجديد بس.
