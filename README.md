# وتين | رعاية صحية منزلية متكاملة

تطبيق Expo (Android / iOS / ويب) بالعربية واتجاه RTL: حجز زيارات منزلية، كتالوج المختبر وحاسبة الطلب، التتبّع المباشر، والملف الصحي.

يعمل التطبيق في وضعين:

| الوضع | متى | ماذا يحدث |
|---|---|---|
| **محلي تجريبي** | بدون ملف `.env` | الدفع محاكى، والحجوزات تُحفظ على الجهاز فقط |
| **الخادم** | عند ضبط `EXPO_PUBLIC_API_URL` | مسارات API في Expo (EAS Hosting) تتحقق وتسعّر وتحفظ الحجز، والدفع الحقيقي عبر Moyasar |

## التشغيل

```bash
npm install
npx expo start
```

امسح رمز QR بتطبيق Expo Go (الوضع المحلي). للدفع الحقيقي وروابط العودة `wateen://` تحتاج نسخة تطوير:

```bash
npx eas-cli@latest build --profile development --platform android
```

## الفحوصات

```bash
npx tsc --noEmit                 # الأنواع (التطبيق والخادم)
npx expo lint
npm test                         # التسعير، تحقق الخادم، مسارات API، والتخزين (ذاكرة + libSQL)
```

تعمل جميعها تلقائياً في GitHub Actions (`.github/workflows/ci.yml`) بعد رفع المشروع.

## الخادم (Expo API Routes على EAS Hosting)

النسخة المنشورة: https://nabd-plus.expo.app (مشروع Expo: `@marwanabah267/wateen`).

الخادم جزء من المشروع نفسه: `app/api/*+api.ts` (مسارات رفيعة) و`server/` (المنطق). يُنشر مع نسخة الويب إلى EAS Hosting.

| المسار | الوظيفة |
|---|---|
| `POST /api/session` | هوية مجهولة موقّعة لكل جهاز (HMAC بـ `SESSION_SECRET`) |
| `GET /api/bookings` | حجوزات هذا الجهاز |
| `POST /api/bookings` | إنشاء حجز: تحقق + تسعير + فحص السعة + فاتورة Moyasar |
| `POST /api/bookings/:id/verify` | التحقق من الدفع بعد العودة |
| `POST /api/moyasar-webhook` | إشعارات Moyasar |
| `POST /api/callback` | طلب اتصال |

### التشغيل محلياً (بدون أي حساب)

```bash
cp .env.example .env          # EXPO_PUBLIC_API_URL=same-origin
SESSION_SECRET=$(openssl rand -hex 32) ALLOW_MEMORY_STORE=1 npm run serve
```

افتح http://localhost:8081 — الويب والـ API معاً، والحجوزات في الذاكرة.

### النشر

1. **قاعدة البيانات:** EAS Hosting لا يوفّر تخزيناً، لذلك يستخدم الخادم [Turso](https://turso.tech) (libSQL عبر HTTP، يعمل داخل Workers، وله خطة مجانية). الجداول تُنشأ تلقائياً عند أول طلب.
   ```bash
   turso db create wateen && turso db show wateen --url && turso db tokens create wateen
   ```
2. **ربط المشروع بـ Expo ونشر الأسرار:**
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx eas-cli@latest env:create --environment production --name TURSO_DATABASE_URL --value libsql://... --visibility sensitive
   npx eas-cli@latest env:create --environment production --name TURSO_AUTH_TOKEN --value ... --visibility sensitive
   npx eas-cli@latest env:create --environment production --name SESSION_SECRET --value "$(openssl rand -hex 32)" --visibility sensitive
   npx eas-cli@latest env:create --environment production --name MOYASAR_SECRET_KEY --value sk_test_... --visibility sensitive
   npx eas-cli@latest env:create --environment production --name MOYASAR_WEBHOOK_SECRET --value ... --visibility sensitive
   npx eas-cli@latest env:create --environment production --name ALLOWED_RETURN_PREFIXES --value "wateen://,https://YOUR-SITE.expo.app/" --visibility plaintext
   ```
3. **النشر:** `npm run deploy` (يصدّر الويب مع مسارات API ثم `eas deploy --prod --environment production`).
   استخدم `sensitive` لا `secret` للمتغيرات: متغيرات `secret` لا تصل إلى EAS Hosting.
4. **التطبيق:** ضع رابط النشر في `EXPO_PUBLIC_API_URL` (في `.env` محلياً، وفي `eas env:create` لنسخ البناء).

### ما الذي يحميه الخادم

- **الأسعار تُحسب على الخادم** من `server/catalog.ts` (مولَّد من بيانات التطبيق بـ `npm run gen:catalog`)؛ أي مبلغ يرسله العميل يُتجاهل. يتحقق `npm test` من تطابق حساب التطبيق والخادم في 3000 طلب عشوائي.
- **كل جهاز يرى حجوزاته فقط**: الرمز موقّع من الخادم، ولا يمكن تزويره أو استخدامه لقراءة حجز جهاز آخر.
- **المواعيد بتوقيت الرياض**، مع فحص سعة كل نافذة (`SLOT_CAPACITY`) ورفض المواعيد الماضية والعاجلة خارج 6 ص – 10 م.
- **رابط العودة بعد الدفع** يُقبل فقط إذا بدأ بإحدى البادئات في `ALLOWED_RETURN_PREFIXES`.
- يرفض الخادم العمل في الإنتاج دون `SESSION_SECRET` وقاعدة بيانات (إلا بـ `ALLOW_MEMORY_STORE=1` صراحةً).

## الدفع (Moyasar)

التدفق: `POST /api/bookings` ينشئ الحجز وفاتورة مستضافة لدى Moyasar ← التطبيق يفتح صفحة الدفع ← بعد العودة يستدعي `verify` الذي **يعيد جلب الفاتورة من Moyasar** ويطابق المبلغ قبل تأكيد الحجز. ويصل الإشعار نفسه إلى `/api/moyasar-webhook` (يُتحقق منه بالرمز السري ثم بإعادة الجلب أيضاً).

> ⚠️ **راجع قبل التشغيل الفعلي:** كُتب محوّل Moyasar (`server/moyasar.ts`) دون الاطلاع على توثيقهم الحالي لأن موقع التوثيق كان محجوباً عن بيئة التطوير. طابِق مسار إنشاء الفاتورة وأسماء الحقول (`success_url`، `back_url`، `callback_url`، `metadata`) وقيم الحالة وشكل إشعار الـ webhook مع https://docs.moyasar.com، وجرّب بمفاتيح الاختبار `sk_test_` أولاً.

في لوحة Moyasar: اضبط رابط الإشعارات على `https://YOUR-SITE.expo.app/api/moyasar-webhook` والرمز السري نفسه الموجود في `MOYASAR_WEBHOOK_SECRET`.

## البناء والنشر

```bash
npx eas-cli@latest build --profile preview --platform android    # APK للتجربة
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform ios
```

مرّر متغيرات `EXPO_PUBLIC_*` في بيئة EAS (`eas env:create`) حتى تُضمَّن في نسخ البناء.

## قبل الإطلاق

- استبدل أرقام الترخيص والممارسين والتقارير التوضيحية في `data/wateenData.ts` ببيانات حقيقية، واحذف تنبيه «نموذج تجريبي».
- الخريطة والمحادثة والتحقق من الترخيص ما زالت محاكاة في الواجهة.
- الدخول الحالي مجهول لكل جهاز؛ للدخول برقم الجوال (OTP) أضف مزوّد رسائل (مثل Unifonic أو Twilio) ومساراً للتحقق.

## البنية

```
app/                 الشاشات (Expo Router)
components/          مكوّنات الواجهة حسب الشاشة
data/                بيانات وتين (الخدمات، التحاليل، المدن، التقارير)
store/               حالة التطبيق (Zustand + AsyncStorage)
services/api.ts      الاتصال بالخادم
lib/backend.ts       عنوان الخادم وتفعيل وضعه
utils/               التسعير، التحقق، التنسيق، البحث العربي
app/api/             مسارات API (EAS Hosting)
server/              منطق الخادم: التحقق، التسعير، الجلسات، التخزين، Moyasar
tests/               اختبارات التسعير والتحقق ومسارات API والتخزين
```
