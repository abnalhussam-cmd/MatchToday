حزمة مشروع MatchToday
====================

ملفات الموقع الرئيسية:
- index.html: أحدث واجهة MatchToday مع إصلاح الشعارات.
- sw.js: Service Worker للتخزين المؤقت وتحديث التطبيق.
- _redirects و netlify.toml: إعدادات نشر Netlify.
- netlify/functions/sportmonks.js: وسيط Netlify الآمن لطلبات Sportmonks.

ملفات Cloudflare (مصدر النشر، وليست ملفات يرفعها Netlify كصفحات):
- cloudflare/matchtoday-api-worker.js: مصدر Worker الخاص بـ API-Football؛ يدعم المسارين /rapid و /apisports.
- cloudflare/sportmonks-worker.js: مصدر Worker منفصل لـ Sportmonks.

مهم قبل النشر:
1) ارفع محتويات المجلد الرئيسي إلى Netlify كما هي، بحيث يكون index.html في جذر النشر.
2) أضف SPORTMONKS_TOKEN في Environment variables في Netlify إذا أردت تشغيل Sportmonks عبر Netlify Function.
3) أسرار Cloudflare لا تضاف داخل index.html. أضف RAPIDAPI_KEY و APISPORTS_KEY إلى Worker الخاص بـ API-Football.
4) إذا نشرت Worker منفصلاً لـ Sportmonks فأضف SPORTMONKS_TOKEN إلى أسراره، ثم ضع رابط ذلك الـ Worker في المتغير SPORTMONKS_CLOUDFLARE_PROXY داخل index.html فقط إذا كنت تستخدم استضافة Cloudflare Pages.
5) ملف index.html الحالي يولّد أيقونات التطبيق وبيان التثبيت ديناميكياً من الشعار المضمّن؛ لذلك لا يحتاج إلى مجلد icons منفصل.

هذه الحزمة تجمع ملفات المشروع المتوفرة في المحادثات والمكتبة. لا تتضمن مفاتيح API أو أسرار الحسابات.
