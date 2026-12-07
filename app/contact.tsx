import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useContact } from '@/data/live';
import { displayPhone, EMERGENCY_NUMBER, normalizeIraqiPhone } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { ApiError, sendMessage } from '@/services/api';
import { toEnglishDigits } from '@/utils/arabic';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ltr, Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { Card, Field } from '@/components/site/Form';
import { Container, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';
import { whatsappUrl } from '@/components/site/SiteFooter';

export default function Contact() {
  const c = useContact();
  const { wide } = useBreakpoint();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'اكتب اسمك';
    if (!normalizeIraqiPhone(toEnglishDigits(phone))) e.phone = 'أدخل رقم جوال عراقي صحيح';
    if (message.trim().length < 5) e.message = 'اكتب رسالتك';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await sendMessage({ name: name.trim(), phone: toEnglishDigits(phone), message: message.trim() });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError && err.field) setErrors({ [err.field]: err.message });
      toast(err instanceof ApiError ? err.message : 'تعذّر الإرسال', 'error');
    } finally {
      setBusy(false);
    }
  };

  const phoneNorm = c.phone ? normalizeIraqiPhone(c.phone) : null;
  const channels: { icon: IconName; title: string; value: string; url: string | null; tone: string }[] = [
    ...(c.whatsapp ? [{ icon: 'message-circle' as IconName, title: 'واتساب', value: 'أسرع طريقة للتواصل', url: whatsappUrl(c.whatsapp, 'مرحباً نبض+'), tone: 'bg-mint-50' }] : []),
    ...(c.phone ? [{ icon: 'phone' as IconName, title: 'اتصل بنا', value: ltr(phoneNorm ? displayPhone(phoneNorm) : c.phone), url: `tel:${c.phone.replace(/\s/g, '')}`, tone: 'bg-brand-50' }] : []),
    ...(c.email ? [{ icon: 'mail' as IconName, title: 'البريد الإلكتروني', value: c.email, url: `mailto:${c.email}`, tone: 'bg-brand-50' }] : []),
    { icon: 'clock', title: 'ساعات العمل', value: c.hours, url: null, tone: 'bg-snow' },
  ];

  return (
    <Page title="تواصل معنا" description="تواصل مع فريق نبض+ للرعاية الصحية المنزلية عبر واتساب أو الهاتف أو نموذج المراسلة." bg="bg-snow">
      <Container className="gap-8 py-12">
        <View className="gap-2">
          <Text weight="bold" className="text-[32px] leading-[50px]">
            تواصل معنا
          </Text>
          <Text className="text-[15px] leading-7 text-slate-500">لديك سؤال قبل الحجز أو ملاحظة على خدمة؟ يسعدنا سماعك.</Text>
        </View>
        <View className={`${wide ? 'flex-row items-start' : ''} gap-6`}>
          <View className="flex-1 gap-3">
            {channels.map((ch) => (
              <Pressable key={ch.title} disabled={!ch.url} onPress={() => ch.url && Linking.openURL(ch.url)} accessibilityRole={ch.url ? 'link' : undefined} className="flex-row items-center gap-4 rounded-3xl border border-slate-100 bg-white p-5">
                <View className={`h-12 w-12 items-center justify-center rounded-2xl ${ch.tone}`}>
                  <Icon name={ch.icon} size={22} color={ch.icon === 'message-circle' ? colors.mint[600] : colors.brand[600]} />
                </View>
                <View className="flex-1">
                  <Text weight="bold" className="text-[16px]">
                    {ch.title}
                  </Text>
                  <Text className="text-[14px] text-slate-500">{ch.value}</Text>
                </View>
                {ch.url && <Icon name="arrow-left" size={18} color={colors.slate[400]} />}
              </Pressable>
            ))}
            {c.areas.length > 0 && (
              <Card className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Icon name="map-pin" size={18} color={colors.brand[600]} />
                  <Text weight="bold" className="text-[16px]">
                    المناطق التي نخدمها حالياً
                  </Text>
                </View>
                <View className="flex-row flex-wrap gap-2">
                  {c.areas.map((a) => (
                    <View key={a} className="rounded-full bg-brand-50 px-3 py-1.5">
                      <Text className="text-[13px] text-brand-700">{a}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}
            <View className="flex-row items-start gap-3 rounded-3xl bg-red-50 p-5">
              <Icon name="triangle-alert" size={20} color={colors.red[600]} />
              <Text className="flex-1 text-[14px] leading-7 text-red-600">في الحالات الطارئة لا تنتظر الرد: اتصل بالإسعاف على {ltr(EMERGENCY_NUMBER)}.</Text>
            </View>
          </View>
          <Card className="flex-1 gap-4">
            {sent ? (
              <View className="items-center gap-3 py-10">
                <Icon name="circle-check" size={44} color={colors.mint[600]} />
                <Text weight="bold" className="text-xl">
                  وصلتنا رسالتك
                </Text>
                <Text className="text-center text-[14px] text-slate-500">سنتواصل معك على رقمك في أقرب وقت خلال ساعات العمل.</Text>
              </View>
            ) : (
              <>
                <Text weight="bold" className="text-lg">
                  أرسل لنا رسالة
                </Text>
                <Field label="الاسم" autoComplete="name" value={name} onChangeText={setName} error={errors.name} maxLength={80} />
                <Field label="رقم الجوال" placeholder="07XX XXX XXXX" keyboardType="phone-pad" ltrInput value={phone} onChangeText={setPhone} error={errors.phone} maxLength={16} />
                <Field label="رسالتك" multiline value={message} onChangeText={setMessage} error={errors.message} maxLength={1000} />
                <Button label="إرسال" variant="brand" size="lg" icon="send" loading={busy} onPress={submit} />
              </>
            )}
          </Card>
        </View>
      </Container>
    </Page>
  );
}
