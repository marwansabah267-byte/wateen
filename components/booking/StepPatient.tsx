import { View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { ITEMS_BY_ID } from '@/data/wateenData';
import { useBookingStore, type BookingDraft } from '@/store/bookingStore';
import { digitsOnly } from '@/utils/arabic';
import { CheckRow, Field, Input, OptionCard, Section, Segmented, StepTitle } from './Form';

/** الخطوة 4: بيانات المريض */
export function StepPatient() {
  const s = useBookingStore(
    useShallow((x) => ({
      forWhom: x.forWhom,
      name: x.name,
      phone: x.phone,
      age: x.age,
      gender: x.gender,
      nationalId: x.nationalId,
      medicalNotes: x.medicalNotes,
      sameGender: x.sameGender,
      consent: x.consent,
      itemIds: x.itemIds,
      errors: x.errors,
      set: x.set,
      setForWhom: x.setForWhom,
      clearError: x.clearError,
    })),
  );

  /** تحديث الحقل ومسح خطئه */
  const update = <K extends keyof BookingDraft>(key: K, value: BookingDraft[K], errKey: string = key) => {
    s.set(key, value);
    s.clearError(errKey);
  };

  const services = s.itemIds.map((id) => ITEMS_BY_ID[id]).filter((i) => i?.kind === 'service');
  const pediatric = services.find((i) => i.kind === 'service' && i.maxAge !== undefined);
  const prescription = services.find((i) => i.kind === 'service' && i.requiresPrescription);
  const other = s.forWhom === 'other';

  return (
    <View className="gap-6">
      <StepTitle title="بيانات المريض" subtitle="نستخدم هذه البيانات لتجهيز الزيارة والتواصل معك فقط." />

      <Segmented
        value={s.forWhom}
        onChange={s.setForWhom}
        options={[
          { id: 'self', label: 'لنفسي', icon: 'user' },
          { id: 'other', label: 'لشخص آخر', icon: 'users' },
        ]}
      />

      <View className="gap-4">
        <Field label={other ? 'اسم المريض الكامل' : 'الاسم الكامل'} error={s.errors.name}>
          <Input
            icon="user"
            value={s.name}
            error={!!s.errors.name}
            onChangeText={(v) => update('name', v)}
            placeholder="الاسم الثنائي على الأقل"
            accessibilityLabel="الاسم الكامل"
            autoComplete="name"
            textContentType="name"
          />
        </Field>

        <Field
          label={other ? 'جوال التواصل' : 'رقم الجوال'}
          error={s.errors.phone}
          hint={other ? 'رقمك أو رقم المريض — سنرسل عليه تفاصيل الزيارة' : 'سنرسل لك رسالة بتفاصيل الحجز وموعد الوصول'}
        >
          <Input
            icon="smartphone"
            ltrInput
            value={s.phone}
            error={!!s.errors.phone}
            onChangeText={(v) => update('phone', digitsOnly(v, 10))}
            placeholder="05XXXXXXXX"
            keyboardType="phone-pad"
            accessibilityLabel="رقم الجوال"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={14}
          />
        </Field>

        <View className="flex-row gap-3">
          <View className="w-28">
            <Field label="العمر" error={s.errors.age}>
              <Input
                ltrInput
                value={s.age}
                error={!!s.errors.age}
                onChangeText={(v) => update('age', digitsOnly(v, 3))}
                placeholder="بالسنوات"
                keyboardType="number-pad"
                accessibilityLabel="العمر بالسنوات"
                maxLength={3}
              />
            </Field>
          </View>
          <View className="flex-1">
            <Field label="الجنس" error={s.errors.gender}>
              <View className="flex-row gap-2">
                {(
                  [
                    { id: 'm', label: 'ذكر' },
                    { id: 'f', label: 'أنثى' },
                  ] as const
                ).map((g) => (
                  <View key={g.id} className="flex-1">
                    <OptionCard compact active={s.gender === g.id} title={g.label} error={!!s.errors.gender} onPress={() => update('gender', g.id)} />
                  </View>
                ))}
              </View>
            </Field>
          </View>
        </View>

        {pediatric && pediatric.kind === 'service' && (
          <View className="flex-row items-start gap-2 rounded-2xl bg-brand-50 p-3">
            <Icon name="baby" size={15} color={colors.brand[600]} style={{ marginTop: 2 }} />
            <Text className="flex-1 text-xs leading-5 text-brand-700">
              «{pediatric.name}» مخصصة لعمر {pediatric.maxAge} سنة فأقل، ويلزم حضور أحد الوالدين أثناء الزيارة.
            </Text>
          </View>
        )}

        <Field label="رقم الهوية / الإقامة" optional error={s.errors.nationalId} hint="يُطلب للمطالبات التأمينية ونتائج المختبر الرسمية">
          <Input
            icon="badge-check"
            ltrInput
            value={s.nationalId}
            error={!!s.errors.nationalId}
            onChangeText={(v) => update('nationalId', digitsOnly(v, 10))}
            placeholder="1XXXXXXXXX"
            keyboardType="number-pad"
            accessibilityLabel="رقم الهوية أو الإقامة"
            maxLength={14}
          />
        </Field>

        <Field label="ملاحظات طبية" optional hint="أمراض مزمنة، حساسية، أدوية حالية — تساعد الممارس على الاستعداد">
          <Input
            multiline
            value={s.medicalNotes}
            onChangeText={(v) => s.set('medicalNotes', v)}
            placeholder="مثال: مريض سكري، حساسية من البنسلين…"
            accessibilityLabel="ملاحظات طبية"
            maxLength={400}
          />
        </Field>
      </View>

      {prescription && (
        <View className="flex-row items-start gap-2 rounded-2xl bg-amber-50 p-3">
          <Icon name="file-text" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-xs leading-5 text-amber-800">
            «{prescription.name}» تتطلب وصفة طبية سارية. يرجى تجهيزها لعرضها على الممارس عند الزيارة.
          </Text>
        </View>
      )}

      <Section title="التفضيلات والموافقة" icon="shield-check">
        <CheckRow checked={s.sameGender} onToggle={() => s.set('sameGender', !s.sameGender)}>
          <Text weight="semibold" className="text-[13px]">
            أفضّل ممارساً من نفس الجنس
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">نلبّي التفضيل حسب التوفّر، وسنبلغك قبل الزيارة إن تعذّر.</Text>
        </CheckRow>
        <CheckRow checked={s.consent} onToggle={() => update('consent', !s.consent)} error={s.errors.consent}>
          <Text className="text-[13px] leading-6">
            أوافق على معالجة بياناتي الصحية وفق <Text weight="semibold" className="text-[13px] text-brand-600">سياسة الخصوصية</Text> ونظام حماية البيانات
            الشخصية، لغرض تقديم الرعاية فقط.
          </Text>
        </CheckRow>
      </Section>
    </View>
  );
}
