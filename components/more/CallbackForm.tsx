import { useState } from 'react';
import { View } from 'react-native';
import { Field, Input, Segmented } from '@/components/booking/Form';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { toast } from '@/components/ui/Toast';
import { backendEnabled } from '@/lib/backend';
import { requestCallback } from '@/services/api';
import { digitsOnly } from '@/utils/arabic';
import { formatPhone } from '@/utils/format';
import { validatePhone, type FieldErrors } from '@/utils/validation';

type When = 'now' | 'morning' | 'evening';
const WHEN_LABEL: Record<When, string> = { now: 'في أقرب وقت', morning: 'صباحاً', evening: 'مساءً' };

/** نموذج طلب اتصال من فريق الرعاية */
export function CallbackForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [when, setWhen] = useState<When>('now');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const submit = () => {
    const e: FieldErrors = {};
    if (name.trim().length < 2) e.name = 'أدخل اسمك';
    const pe = validatePhone(phone);
    if (pe) e.phone = pe;
    setErrors(e);
    if (Object.keys(e).length) return;
    setSending(true);
    const ticket = `CB-${Math.floor(10000 + Math.random() * 89999)}`;
    if (!backendEnabled) {
      setTimeout(() => {
        setSending(false);
        setDone(ticket);
      }, 900);
      return;
    }
    requestCallback({ name: name.trim(), phone, preferred: when, topic: topic.trim() })
      .then(() => setDone(ticket))
      .catch((err: Error) => toast(err.message, 'info'))
      .finally(() => setSending(false));
  };

  if (done) {
    return (
      <View className="items-center gap-2 rounded-3xl bg-mint-50 p-5" accessibilityLiveRegion="polite">
        <Icon name="phone-incoming" size={28} color={colors.mint[600]} />
        <Text weight="bold" className="text-[15px] text-mint-700">
          تم استلام طلبك
        </Text>
        <Text className="text-center text-xs leading-5 text-mint-700">
          سيتصل بك فريق الرعاية على {ltr(formatPhone(phone))} {WHEN_LABEL[when]}. رقم الطلب {ltr(done)}.
        </Text>
        <Button
          label="طلب جديد"
          size="sm"
          variant="ghost"
          onPress={() => {
            setDone(null);
            setTopic('');
          }}
        />
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-3xl bg-white p-4">
      <Field label="الاسم" error={errors.name}>
        <Input
          icon="user"
          value={name}
          error={!!errors.name}
          onChangeText={(v) => {
            setName(v);
            setErrors(({ name: _n, ...r }) => r);
          }}
          placeholder="اسمك"
          accessibilityLabel="الاسم لطلب الاتصال"
        />
      </Field>
      <Field label="رقم الجوال" error={errors.phone}>
        <Input
          icon="smartphone"
          ltrInput
          value={phone}
          error={!!errors.phone}
          onChangeText={(v) => {
            setPhone(digitsOnly(v, 11));
            setErrors(({ phone: _p, ...r }) => r);
          }}
          placeholder="07XXXXXXXXX"
          keyboardType="phone-pad"
          accessibilityLabel="رقم الجوال لطلب الاتصال"
          maxLength={14}
        />
      </Field>
      <Field label="الوقت المناسب للاتصال" optional>
        <Segmented<When>
          value={when}
          onChange={setWhen}
          options={[
            { id: 'now', label: 'الآن' },
            { id: 'morning', label: 'صباحاً' },
            { id: 'evening', label: 'مساءً' },
          ]}
        />
      </Field>
      <Field label="الموضوع" optional>
        <Input multiline value={topic} onChangeText={setTopic} placeholder="مثال: استفسار عن باقة الفحص الشامل" accessibilityLabel="موضوع الاتصال" maxLength={300} />
      </Field>
      <Button label="اطلب اتصالاً" icon="phone-incoming" loading={sending} onPress={submit} />
    </View>
  );
}
