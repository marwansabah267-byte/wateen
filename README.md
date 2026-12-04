# وتين | رعاية صحية منزلية متكاملة

تطبيق Expo (Android / iOS / ويب) بالعربية واتجاه RTL: حجز زيارات منزلية، كتالوج المختبر وحاسبة الطلب، التتبّع المباشر، والملف الصحي.

يعمل التطبيق في وضعين:

| الوضع | متى | ماذا يحدث |
|---|---|---|
| **محلي تجريبي** | بدون ملف `.env` | الدفع محاكى، والحجوزات تُحفظ على الجهاز فقط |
| **الخادم** | عند ضبط متغيرات Supabase | الخادم يتحقق ويسعّر ويحفظ الحجز، والدفع الحقيقي عبر Moyasar |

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
npx tsc --noEmit                 # أنواع التطبيق
npm run typecheck:functions      # أنواع Edge Functions
npx expo lint
npm test                         # تطابق التسعير بين التطبيق والخادم + تحقق الخادم
```

تعمل جميعها تلقائياً في GitHub Actions (`.github/workflows/ci.yml`) بعد رفع المشروع.

## إعداد الخادم (Supabase)

1. أنشئ مشروعاً في Supabase، وفعّل **Anonymous Sign-Ins** من إعدادات المصادقة (كل جهاز يحصل على هوية حتى تعمل سياسات RLS).
2. اربط المشروع وطبّق قاعدة البيانات:
   ```bash
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase db push
   ```
3. اضبط الأسرار ثم انشر الدوال:
   ```bash
   cp supabase/functions/.env.example supabase/functions/.env   # ثم عدّل القيم
   npx supabase secrets set --env-file supabase/functions/.env
   npx supabase functions deploy create-booking
   npx supabase functions deploy verify-payment
   npx supabase functions deploy moyasar-webhook --no-verify-jwt
   ```
4. في التطبيق: `cp .env.example .env` وضع رابط المشروع والمفتاح العام (anon).

### ما الذي يحميه الخادم

- **الأسعار تُحسب على الخادم** من `supabase/functions/_shared/catalog.ts` (مولَّد من بيانات التطبيق بـ `npm run gen:catalog`)؛ أي مبلغ يرسله العميل يُتجاهل. يتحقق `npm test` من تطابق حساب التطبيق والخادم في 3000 طلب عشوائي.
- **العميل لا يكتب على جدول الحجوزات مباشرة**: سياسات RLS تسمح له بقراءة حجوزاته فقط، والكتابة عبر الدوال بمفتاح الخدمة.
- **المواعيد بتوقيت الرياض**، مع فحص سعة كل نافذة (`SLOT_CAPACITY`) ورفض المواعيد الماضية والعاجلة خارج 6 ص – 10 م.
- **رابط العودة بعد الدفع** يُقبل فقط إذا بدأ بإحدى البادئات في `ALLOWED_RETURN_PREFIXES` (أضف رابط موقعك إن نشرت نسخة الويب).

## الدفع (Moyasar)

التدفق: `create-booking` ينشئ الحجز وفاتورة مستضافة لدى Moyasar ← التطبيق يفتح صفحة الدفع ← بعد العودة يستدعي `verify-payment` الذي **يعيد جلب الفاتورة من Moyasar** ويطابق المبلغ قبل تأكيد الحجز. ويصل الإشعار نفسه إلى `moyasar-webhook` (يُتحقق منه بالرمز السري ثم بإعادة الجلب أيضاً).

> ⚠️ **راجع قبل التشغيل الفعلي:** كُتب محوّل Moyasar (`supabase/functions/_shared/moyasar.ts` و`moyasar-webhook`) دون الاطلاع على توثيقهم الحالي لأن موقع التوثيق كان محجوباً عن بيئة التطوير. طابِق مسار إنشاء الفاتورة وأسماء الحقول (`success_url`، `back_url`، `callback_url`، `metadata`) وقيم الحالة وشكل إشعار الـ webhook مع https://docs.moyasar.com، وجرّب بمفاتيح الاختبار `sk_test_` أولاً.

في لوحة Moyasar: اضبط رابط الإشعارات على
`https://YOUR-PROJECT-REF.supabase.co/functions/v1/moyasar-webhook` والرمز السري نفسه الموجود في `MOYASAR_WEBHOOK_SECRET`.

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
- الدخول الحالي مجهول لكل جهاز؛ للدخول برقم الجوال (OTP) فعّل مزوّد رسائل في Supabase.

## البنية

```
app/                 الشاشات (Expo Router)
components/          مكوّنات الواجهة حسب الشاشة
data/                بيانات وتين (الخدمات، التحاليل، المدن، التقارير)
store/               حالة التطبيق (Zustand + AsyncStorage)
services/api.ts      الاتصال بالخادم
lib/supabase.ts      عميل Supabase
utils/               التسعير، التحقق، التنسيق، البحث العربي
supabase/            قاعدة البيانات (migrations) والدوال (functions)
tests/               اختبارات التسعير وتحقق الخادم
```
