import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { displayPhone, isServiceId, normalizeIraqiPhone, SERVICE_IDS, SERVICES, type ServiceId } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { ApiError, createOrder, sendOtp, verifiedPhone, verifyOtp, type Order } from '@/services/api';
import { locateUser } from '@/utils/geo';
import { toEnglishDigits } from '@/utils/arabic';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ltr, Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { Card, Choices, Field } from '@/components/site/Form';
import { Container, go } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

type Step = 'service' | 'phone' | 'otp' | 'details' | 'review' | 'done';
const STEPS: { key: Step; label: string }[] = [
  { key: 'service', label: 'الخدمة' },
  { key: 'phone', label: 'رقم الهاتف' },
  { key: 'details', label: 'المريض والعنوان' },
  { key: 'review', label: 'التأكيد' },
];
const GENDERS = [
  { value: 'any' as const, label: 'لا يهم' },
  { value: 'f' as const, label: 'ممرضة / معالجة' },
  { value: 'm' as const, label: 'ممرض / معالج' },
];

function Progress({ step }: { step: Step }) {
  const idx = STEPS.findIndex((s) => s.key === (step === 'otp' ? 'phone' : step));
  return (
    <View className="flex-row items-center gap-2">
      {STEPS.map((s, i) => (
        <View key={s.key} className="flex-1 gap-1.5">
          <View className={`h-1.5 rounded-full ${i <= idx ? 'bg-brand-600' : 'bg-slate-200'}`} />
          <Text weight={i === idx ? 'bold' : 'regular'} className={`text-[12px] ${i <= idx ? 'text-brand-700' : 'text-slate-400'}`}>
            {s.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function Book() {
  const params = useLocalSearchParams<{ service?: string }>();
  const [step, setStep] = useState<Step>(isServiceId(params.service) ? 'phone' : 'service');
  const [service, setService] = useState<ServiceId | null>(isServiceId(params.service) ? params.service : null);
  const [items, setItems] = useState<string[]>([]);
  const [phoneInput, setPhoneInput] = useState('');
  const [phone, setPhone] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const [patientName, setPatientName] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [area, setArea] = useState('');
  const [addressDesc, setAddressDesc] = useState('');
  const [notes, setNotes] = useState('');
  const [gender, setGender] = useState<'any' | 'm' | 'f'>('any');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // رقم مؤكَّد سابقاً على هذا الجهاز: نعبّئه تلقائياً
  useEffect(() => {
    verifiedPhone().then((p) => p && setPhoneInput(displayPhone(p).replace(/\s/g, '')));
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const startResendTimer = () => {
    setResendIn(60);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setResendIn((s) => (s <= 1 ? (clearInterval(timer.current!), 0) : s - 1)), 1000);
  };

  const fail = (e: unknown) => {
    if (e instanceof ApiError) {
      if (e.code === 'phone_unverified') {
        setStep('phone');
        setErrors({ phone: e.message });
      } else if (e.field) setErrors({ [e.field]: e.message });
      toast(e.message, 'error');
    } else toast('حدث خطأ غير متوقع، حاول مجدداً', 'error');
  };

  const submitPhone = async () => {
    const p = normalizeIraqiPhone(toEnglishDigits(phoneInput));
    if (!p) return setErrors({ phone: 'أدخل رقم جوال عراقي صحيح، مثل 07701234567' });
    setErrors({});
    if ((await verifiedPhone()) === p) {
      setPhone(p);
      return setStep('details');
    }
    setBusy(true);
    try {
      const r = await sendOtp(p);
      setPhone(p);
      if (!r.required) return setStep('details');
      if (r.devCode) toast(`رمز تجريبي: ${r.devCode}`, 'info');
      setCode('');
      startResendTimer();
      setStep('otp');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async () => {
    const c = toEnglishDigits(code).replace(/\D/g, '');
    if (c.length !== 6) return setErrors({ code: 'أدخل الرمز المكوّن من 6 أرقام' });
    setBusy(true);
    try {
      await verifyOtp(phone!, c);
      setErrors({});
      toast('تم تأكيد رقمك');
      setStep('details');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    try {
      const r = await sendOtp(phone!);
      if (r.devCode) toast(`رمز تجريبي: ${r.devCode}`, 'info');
      else toast('أرسلنا رمزاً جديداً على واتساب');
      startResendTimer();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const locate = async () => {
    setLocating(true);
    const r = await locateUser();
    setLocating(false);
    if (r === 'denied') return toast('لم تسمح بالوصول إلى موقعك. يمكنك كتابة العنوان يدوياً', 'error');
    if (r === 'unavailable') return toast('تعذّر تحديد موقعك الآن. اكتب العنوان يدوياً', 'error');
    setCoords(r.coords);
    if (r.area && !area) setArea(r.area);
    setErrors((e) => ({ ...e, location: '' }));
    toast('تم تحديد موقعك');
  };

  const checkDetails = () => {
    const e: Record<string, string> = {};
    if (patientName.trim().split(/\s+/).length < 2) e.patientName = 'اكتب اسم المريض الثنائي على الأقل';
    if (area.trim().length < 2) e.area = 'اكتب المدينة والمنطقة';
    if (addressDesc.trim().length < 6) e.addressDesc = 'صف العنوان بدقة (أقرب نقطة دالة، الشارع، رقم الدار)';
    setErrors(e);
    if (Object.keys(e).length === 0) setStep('review');
  };

  const confirm = async () => {
    setBusy(true);
    try {
      const r = await createOrder({
        service: service!,
        items,
        phone: phone!,
        patientName: patientName.trim(),
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        area: area.trim(),
        addressDesc: addressDesc.trim(),
        notes: notes.trim() || undefined,
        preferredGender: gender,
      });
      setOrder(r.order);
      setStep('done');
    } catch (e) {
      fail(e);
      if (e instanceof ApiError && e.field && ['patientName', 'area', 'addressDesc', 'location'].includes(e.field)) setStep('details');
    } finally {
      setBusy(false);
    }
  };

  const s = service ? SERVICES[service] : null;
  const back = (to: Step) => (
    <Pressable onPress={() => { setErrors({}); setStep(to); }} accessibilityRole="button" className="flex-row items-center gap-1 self-start py-1">
      <Icon name="arrow-right" size={16} color={colors.slate[500]} />
      <Text className="text-[14px] text-slate-500">رجوع</Text>
    </Pressable>
  );

  return (
    <Page title="احجز خدمة" description="اطلب التمريض المنزلي أو العلاج الطبيعي أو التحاليل في المنزل مع نبض+." bg="bg-snow">
      <Container className="max-w-[760px] gap-6 py-10">
        {step !== 'done' && (
          <>
            <View className="gap-1">
              <Text weight="bold" className="text-[28px] leading-[44px]">
                احجز خدمة
              </Text>
              <Text className="text-[14px] text-slate-500">بضع خطوات قصيرة، ثم يتصل بك فريقنا لتأكيد الموعد والسعر.</Text>
            </View>
            <Progress step={step} />
          </>
        )}

        <Animated.View key={step} entering={FadeIn.duration(200)}>
          {step === 'service' && (
            <Card className="gap-4">
              <Text weight="bold" className="text-lg">
                ما الخدمة التي تحتاجها؟
              </Text>
              {SERVICE_IDS.map((id) => {
                const on = service === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => {
                      if (service !== id) setItems([]);
                      setService(id);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    className={`flex-row items-center gap-4 rounded-2xl border p-4 ${on ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white'}`}
                  >
                    <View className={`h-12 w-12 items-center justify-center rounded-2xl ${on ? 'bg-brand-600' : 'bg-snow'}`}>
                      <Icon name={SERVICES[id].icon as IconName} size={22} color={on ? colors.white : colors.brand[600]} />
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text weight="bold" className="text-[16px]">
                        {SERVICES[id].title}
                      </Text>
                      <Text numberOfLines={2} className="text-[13px] leading-6 text-slate-500">
                        {SERVICES[id].summary}
                      </Text>
                    </View>
                    <View className={`h-6 w-6 items-center justify-center rounded-full border-2 ${on ? 'border-brand-600' : 'border-slate-300'}`}>
                      {on && <View className="h-3 w-3 rounded-full bg-brand-600" />}
                    </View>
                  </Pressable>
                );
              })}
              {s && (
                <Choices
                  label="حدّد ما تحتاجه (اختياري، يساعدنا على تجهيز الكادر المناسب)"
                  options={s.items}
                  value={items}
                  multi
                  onChange={(v) => setItems((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]))}
                />
              )}
              <Button label="التالي" variant="brand" size="lg" trailingIcon="arrow-left" disabled={!service} onPress={() => setStep('phone')} />
            </Card>
          )}

          {step === 'phone' && (
            <Card className="gap-4">
              {back('service')}
              <View className="flex-row items-center gap-3 rounded-2xl bg-brand-50 p-3">
                <Icon name={s!.icon as IconName} size={20} color={colors.brand[600]} />
                <Text weight="semibold" className="flex-1 text-[14px] text-brand-700">
                  {s!.title}
                </Text>
              </View>
              <Text weight="bold" className="text-lg">
                أدخل رقم هاتفك
              </Text>
              <Text className="text-[14px] leading-7 text-slate-500">سنرسل لك رمز تأكيد على واتساب، ونتواصل معك على هذا الرقم بخصوص الطلب.</Text>
              <Field
                label="رقم الجوال"
                placeholder="07XX XXX XXXX"
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                ltrInput
                value={phoneInput}
                onChangeText={(t) => setPhoneInput(t)}
                error={errors.phone}
                onSubmitEditing={submitPhone}
                maxLength={16}
              />
              <Button label="إرسال رمز التأكيد" variant="brand" size="lg" icon="message-circle" loading={busy} onPress={submitPhone} />
            </Card>
          )}

          {step === 'otp' && (
            <Card className="gap-4">
              {back('phone')}
              <Text weight="bold" className="text-lg">
                أدخل رمز التأكيد
              </Text>
              <Text className="text-[14px] leading-7 text-slate-500">
                أرسلنا رمزاً من 6 أرقام عبر واتساب إلى الرقم {ltr(displayPhone(phone!))}. الرمز صالح لمدة 10 دقائق.
              </Text>
              <Field
                label="رمز التأكيد"
                placeholder="••••••"
                keyboardType="number-pad"
                autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
                textContentType="oneTimeCode"
                ltrInput
                maxLength={6}
                value={code}
                onChangeText={setCode}
                error={errors.code}
                onSubmitEditing={submitCode}
                style={{ letterSpacing: 8, fontSize: 22, textAlign: 'center' }}
              />
              <Button label="تأكيد" variant="brand" size="lg" icon="shield-check" loading={busy} onPress={submitCode} />
              <Pressable disabled={resendIn > 0 || busy} onPress={resend} accessibilityRole="button" className="items-center py-2">
                <Text className={`text-[14px] ${resendIn > 0 ? 'text-slate-400' : 'text-brand-600'}`}>
                  {resendIn > 0 ? `إعادة الإرسال بعد ${resendIn} ثانية` : 'لم يصلك الرمز؟ أعد الإرسال'}
                </Text>
              </Pressable>
            </Card>
          )}

          {step === 'details' && (
            <Card className="gap-5">
              {back('phone')}
              <Text weight="bold" className="text-lg">
                بيانات المريض والعنوان
              </Text>
              <Field label="اسم المريض" placeholder="الاسم الثنائي أو الثلاثي" autoComplete="name" value={patientName} onChangeText={setPatientName} error={errors.patientName} maxLength={80} />
              <View className="gap-2">
                <Text weight="semibold" className="text-[14px]">
                  موقع المنزل
                </Text>
                <Pressable
                  onPress={locate}
                  disabled={locating}
                  accessibilityRole="button"
                  className={`flex-row items-center gap-3 rounded-2xl border border-dashed p-4 ${coords ? 'border-mint-500 bg-mint-50' : errors.location ? 'border-red-500' : 'border-brand-200 bg-brand-50'}`}
                >
                  <Icon name={coords ? 'map-pin-check' : 'locate-fixed'} size={22} color={coords ? colors.mint[700] : colors.brand[600]} />
                  <View className="flex-1">
                    <Text weight="semibold" className={`text-[15px] ${coords ? 'text-mint-700' : 'text-brand-700'}`}>
                      {locating ? 'جارٍ تحديد موقعك…' : coords ? 'تم تحديد موقعك على الخريطة' : 'حدّد موقعي الحالي'}
                    </Text>
                    <Text className="text-[12px] text-slate-500">{coords ? 'اضغط للتحديث إن لم تكن في المنزل الآن' : 'اختياري، ويساعد الكادر على الوصول بسرعة'}</Text>
                  </View>
                </Pressable>
                {errors.location ? <Text className="text-[12px] text-red-600">{errors.location}</Text> : null}
              </View>
              <Field label="المدينة والمنطقة" placeholder="مثال: بغداد، المنصور" value={area} onChangeText={setArea} error={errors.area} maxLength={80} />
              <Field
                label="وصف العنوان"
                placeholder="أقرب نقطة دالة، اسم الشارع، رقم الزقاق والدار، الطابق"
                multiline
                value={addressDesc}
                onChangeText={setAddressDesc}
                error={errors.addressDesc}
                maxLength={400}
              />
              <Choices label="جنس الكادر المفضّل" options={GENDERS} value={gender} onChange={setGender} />
              <Field label="ملاحظات" optional placeholder="حالة المريض، الأدوية الموصوفة، الوقت المناسب للزيارة…" multiline value={notes} onChangeText={setNotes} maxLength={600} />
              <Button label="مراجعة الطلب" variant="brand" size="lg" trailingIcon="arrow-left" onPress={checkDetails} />
            </Card>
          )}

          {step === 'review' && (
            <Card className="gap-4">
              {back('details')}
              <Text weight="bold" className="text-lg">
                راجع طلبك
              </Text>
              {[
                { icon: s!.icon as IconName, label: 'الخدمة', value: s!.title + (items.length ? `\n${items.map((i) => `• ${i}`).join('\n')}` : '') },
                { icon: 'phone' as IconName, label: 'رقم الهاتف', value: ltr(displayPhone(phone!)) },
                { icon: 'user' as IconName, label: 'اسم المريض', value: patientName.trim() },
                { icon: 'map-pin' as IconName, label: 'العنوان', value: `${area.trim()}\n${addressDesc.trim()}${coords ? '\n(تم إرفاق الموقع على الخريطة)' : ''}` },
                { icon: 'users' as IconName, label: 'جنس الكادر', value: GENDERS.find((g) => g.value === gender)!.label },
                ...(notes.trim() ? [{ icon: 'file-text' as IconName, label: 'ملاحظات', value: notes.trim() }] : []),
              ].map((r) => (
                <View key={r.label} className="flex-row gap-3 border-b border-slate-100 pb-3">
                  <Icon name={r.icon} size={18} color={colors.brand[600]} />
                  <View className="flex-1 gap-0.5">
                    <Text className="text-[12px] text-slate-500">{r.label}</Text>
                    <Text weight="medium" className="text-[15px] leading-7">
                      {r.value}
                    </Text>
                  </View>
                </View>
              ))}
              <View className="flex-row items-start gap-2 rounded-2xl bg-mint-50 p-3">
                <Icon name="banknote" size={18} color={colors.mint[700]} />
                <Text className="flex-1 text-[13px] leading-6 text-mint-700">
                  لا دفع الآن. يتصل بك فريقنا لتأكيد الموعد والسعر، وتدفع نقداً بعد تقديم الخدمة.
                </Text>
              </View>
              <Text className="text-[12px] leading-6 text-slate-500">
                بالضغط على «تأكيد الطلب» توافق على{' '}
                <Text className="text-[12px] text-brand-600" onPress={() => go('/terms')}>
                  الشروط والأحكام
                </Text>{' '}
                و
                <Text className="text-[12px] text-brand-600" onPress={() => go('/privacy')}>
                  سياسة الخصوصية
                </Text>
                .
              </Text>
              <Button label="تأكيد الطلب" variant="mint" size="lg" icon="circle-check" loading={busy} onPress={confirm} />
            </Card>
          )}

          {step === 'done' && order && (
            <Card className="items-center gap-4 py-10">
              <View className="h-20 w-20 items-center justify-center rounded-full bg-mint-100">
                <Icon name="circle-check" size={44} color={colors.mint[600]} />
              </View>
              <Text weight="bold" className="text-center text-2xl">
                تم استلام طلبك
              </Text>
              <Text className="max-w-[460px] text-center text-[15px] leading-7 text-slate-500">
                سيتصل بك فريق نبض+ على الرقم {ltr(displayPhone(phone!))} قريباً لتأكيد الموعد والتفاصيل.
              </Text>
              <View className="items-center rounded-2xl bg-snow px-6 py-3">
                <Text className="text-[12px] text-slate-500">رقم الطلب</Text>
                <Text weight="bold" className="text-xl text-brand-700">
                  {ltr(order.id)}
                </Text>
              </View>
              <View className="mt-2 w-full max-w-[420px] gap-3">
                <Button label="طلباتي" variant="brand" icon="history" onPress={() => go('/account')} />
                <Button label="العودة للرئيسية" variant="outline" onPress={() => go('/')} />
              </View>
            </Card>
          )}
        </Animated.View>
      </Container>
    </Page>
  );
}
