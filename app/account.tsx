import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, View } from 'react-native';
import { displayPhone, normalizeIraqiPhone, ORDER_STATUS, SERVICES, type OrderStatus } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { ApiError, getConfig, listOrders, sendOtp, signOut, verifiedPhone, verifyOtp, type Order } from '@/services/api';
import { toEnglishDigits } from '@/utils/arabic';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ltr, Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { Card, Field } from '@/components/site/Form';
import { Container, go } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

const TONE: Record<OrderStatus, { box: string; text: string }> = {
  new: { box: 'bg-brand-50', text: 'text-brand-700' },
  confirmed: { box: 'bg-amber-50', text: 'text-amber-700' },
  completed: { box: 'bg-mint-50', text: 'text-mint-700' },
  cancelled: { box: 'bg-slate-100', text: 'text-slate-500' },
};

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
/** «7 ديسمبر 2026، 8:59 م» بأرقام لاتينية ودون التباس في الاتجاه */
function when(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const h = d.getHours() % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}، ${ltr(`${h}:${String(d.getMinutes()).padStart(2, '0')}`)} ${d.getHours() < 12 ? 'ص' : 'م'}`;
}

function OrderCard({ o }: { o: Order }) {
  const [open, setOpen] = useState(false);
  const t = TONE[o.status] ?? TONE.new;
  return (
    <Card className="gap-3 p-4">
      <Pressable onPress={() => setOpen((x) => !x)} accessibilityRole="button" accessibilityState={{ expanded: open }} className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50">
          <Icon name={(SERVICES[o.service]?.icon ?? 'heart-pulse') as IconName} size={20} color={colors.brand[600]} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text weight="bold" className="text-[15px]">
            {o.serviceTitle}
          </Text>
          <Text className="text-[12px] text-slate-500">
            {ltr(o.id)} · {when(o.createdAt)}
          </Text>
        </View>
        <View className={`rounded-full px-3 py-1 ${t.box}`}>
          <Text weight="semibold" className={`text-[12px] ${t.text}`}>
            {ORDER_STATUS[o.status] ?? o.status}
          </Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.slate[400]} />
      </Pressable>
      {open && (
        <View className="gap-2 border-t border-slate-100 pt-3">
          {[
            { label: 'المريض', value: o.patientName },
            { label: 'العنوان', value: `${o.area} — ${o.addressDesc}` },
            ...(o.items.length ? [{ label: 'التفاصيل', value: o.items.join('، ') }] : []),
            ...(o.notes ? [{ label: 'ملاحظات', value: o.notes }] : []),
          ].map((r) => (
            <View key={r.label} className="flex-row gap-2">
              <Text className="w-20 text-[13px] text-slate-500">{r.label}</Text>
              <Text className="flex-1 text-[14px] leading-6">{r.value}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

async function fetchAccount() {
  const [cfg, phone] = await Promise.all([getConfig(), verifiedPhone()]);
  const orders = !cfg.otp || phone ? (await listOrders()).orders : [];
  return { otp: cfg.otp, phone, orders };
}

export default function Account() {
  const [loading, setLoading] = useState(true);
  const [otp, setOtp] = useState(false);
  const [phone, setPhone] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  // تسجيل الدخول برقم الهاتف
  const [phoneInput, setPhoneInput] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  // الحالة الابتدائية loading=true؛ الحالة تُضبط فقط بعد وصول البيانات
  const load = useCallback(() => {
    fetchAccount().then(
      (r) => {
        setOtp(r.otp);
        setPhone(r.phone);
        setOrders(r.orders);
        setError(null);
        setLoading(false);
      },
      (e) => {
        setError(e instanceof ApiError ? e.message : 'تعذّر تحميل البيانات');
        setLoading(false);
      },
    );
  }, []);

  useEffect(load, [load]);

  const reload = () => {
    setLoading(true);
    load();
  };

  const requestCode = async () => {
    const p = normalizeIraqiPhone(toEnglishDigits(phoneInput));
    if (!p) return setFieldErr({ phone: 'أدخل رقم جوال عراقي صحيح' });
    setBusy(true);
    try {
      const r = await sendOtp(p);
      if (r.devCode) toast(`رمز تجريبي: ${r.devCode}`, 'info');
      setFieldErr({});
      setPending(p);
    } catch (e) {
      setFieldErr({ phone: e instanceof ApiError ? e.message : 'تعذّر الإرسال' });
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = async () => {
    setBusy(true);
    try {
      await verifyOtp(pending!, toEnglishDigits(code).replace(/\D/g, ''));
      setPending(null);
      setCode('');
      reload();
    } catch (e) {
      setFieldErr({ code: e instanceof ApiError ? e.message : 'الرمز غير صحيح' });
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    await signOut();
    setPhone(null);
    setOrders([]);
    reload();
  };

  const needsLogin = otp && !phone;

  return (
    <Page title="حسابي" description="سجلّ طلباتك في نبض+." bg="bg-snow">
      <Container className="max-w-[760px] gap-6 py-10">
        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text weight="bold" className="text-[28px] leading-[44px]">
              حسابي
            </Text>
            {phone ? <Text className="text-[14px] text-slate-500">رقمك المؤكَّد: {ltr(displayPhone(phone))}</Text> : null}
          </View>
          {phone ? <Button label="خروج" size="sm" variant="outline" icon="log-out" onPress={logout} /> : null}
        </View>

        {loading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={colors.brand[600]} />
          </View>
        ) : error ? (
          <Card className="items-center gap-3 py-10">
            <Icon name="circle-alert" size={32} color={colors.red[500]} />
            <Text className="text-center text-[15px] text-slate-600">{error}</Text>
            <Button label="إعادة المحاولة" variant="outline" icon="rotate-ccw" onPress={reload} />
          </Card>
        ) : needsLogin ? (
          <Card className="gap-4">
            <Text weight="bold" className="text-lg">
              ادخل برقم هاتفك
            </Text>
            <Text className="text-[14px] leading-7 text-slate-500">لعرض طلباتك السابقة، أدخل الرقم الذي طلبت به، وسنرسل لك رمز تأكيد على واتساب.</Text>
            {!pending ? (
              <>
                <Field label="رقم الجوال" placeholder="07XX XXX XXXX" keyboardType="phone-pad" ltrInput value={phoneInput} onChangeText={setPhoneInput} error={fieldErr.phone} maxLength={16} />
                <Button label="إرسال الرمز" variant="brand" icon="message-circle" loading={busy} onPress={requestCode} />
              </>
            ) : (
              <>
                <Field
                  label={`الرمز المرسل إلى ${ltr(displayPhone(pending))}`}
                  keyboardType="number-pad"
                  autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
                  textContentType="oneTimeCode"
                  ltrInput
                  maxLength={6}
                  value={code}
                  onChangeText={setCode}
                  error={fieldErr.code}
                  style={{ letterSpacing: 8, fontSize: 22, textAlign: 'center' }}
                />
                <Button label="تأكيد" variant="brand" icon="shield-check" loading={busy} onPress={confirmCode} />
                <Button label="تغيير الرقم" variant="ghost" onPress={() => setPending(null)} />
              </>
            )}
          </Card>
        ) : (
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text weight="bold" className="text-lg">
                طلباتي
              </Text>
              <Pressable onPress={reload} accessibilityRole="button" accessibilityLabel="تحديث" className="p-2">
                <Icon name="rotate-ccw" size={18} color={colors.slate[500]} />
              </Pressable>
            </View>
            {!otp && (
              <Text className="text-[12px] leading-6 text-slate-500">تظهر هنا الطلبات المرسلة من هذا الجهاز أو المتصفح.</Text>
            )}
            {orders.length === 0 ? (
              <Card className="items-center gap-3 py-12">
                <Icon name="clipboard-check" size={36} color={colors.slate[300]} />
                <Text className="text-[15px] text-slate-500">لا توجد طلبات بعد</Text>
                <Button label="احجز خدمة الآن" variant="brand" icon="calendar-plus" onPress={() => go('/book')} />
              </Card>
            ) : (
              orders.map((o) => <OrderCard key={o.id} o={o} />)
            )}
          </View>
        )}
      </Container>
    </Page>
  );
}
