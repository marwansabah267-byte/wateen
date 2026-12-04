import { Pressable, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { COUPONS, PAYMENT_METHODS } from '@/data/wateenData';
import { describeSchedule, useBookingStore, useBookingTotals, type BookingStep } from '@/store/bookingStore';
import { formatPhone, sar } from '@/utils/format';
import { CheckRow, FieldError, Input, OptionCard, Section, StepTitle } from './Form';
import { PriceLines } from './PriceLines';

function ReviewRow({ icon, title, value, onEdit }: { icon: IconName; title: string; value: string; onEdit: () => void }) {
  return (
    <View className="flex-row items-start gap-3 py-3">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-snow">
        <Icon name={icon} size={17} color={colors.navy[800]} />
      </View>
      <View className="flex-1">
        <Text className="text-[11px] text-slate-500">{title}</Text>
        <Text weight="medium" className="mt-0.5 text-[13px] leading-5">
          {value}
        </Text>
      </View>
      <Pressable onPress={onEdit} hitSlop={10} accessibilityRole="button" accessibilityLabel={`تعديل ${title}`}>
        <Text weight="semibold" className="text-xs text-brand-600">
          تعديل
        </Text>
      </Pressable>
    </View>
  );
}

/** الخطوة 5: المراجعة، الكوبون، طريقة الدفع، والموافقة على الشروط */
export function StepPayment() {
  const s = useBookingStore(
    useShallow((x) => ({
      express: x.express,
      date: x.date,
      hour: x.hour,
      city: x.city,
      district: x.district,
      street: x.street,
      building: x.building,
      name: x.name,
      phone: x.phone,
      couponInput: x.couponInput,
      coupon: x.coupon,
      payment: x.payment,
      terms: x.terms,
      errors: x.errors,
      set: x.set,
      goTo: x.goTo,
      applyCoupon: x.applyCoupon,
      removeCoupon: x.removeCoupon,
      clearError: x.clearError,
    })),
  );
  const t = useBookingTotals();
  const labOnly = t.items.length > 0 && t.items.every((i) => i.kind === 'lab');
  const edit = (st: BookingStep) => () => s.goTo(st);

  const apply = () => {
    const res = s.applyCoupon();
    if (res.ok) toast(res.message, 'success');
  };

  return (
    <View className="gap-6">
      <StepTitle title="المراجعة والدفع" subtitle="راجع تفاصيل الزيارة ثم اختر طريقة الدفع المناسبة." />

      <View className="rounded-3xl border border-slate-100 bg-white px-4">
        <ReviewRow icon="stethoscope" title="الخدمات" value={t.items.map((i) => i.name).join('، ')} onEdit={edit(1)} />
        <View className="h-px bg-slate-100" />
        <ReviewRow
          icon="map-pin"
          title="العنوان"
          value={[s.city, s.district, s.street, s.building].filter(Boolean).join('، ')}
          onEdit={edit(2)}
        />
        <View className="h-px bg-slate-100" />
        <ReviewRow icon="calendar-clock" title="الموعد" value={describeSchedule(s)} onEdit={edit(3)} />
        <View className="h-px bg-slate-100" />
        <ReviewRow icon="user" title="المريض" value={`${s.name.trim()} · ${ltr(formatPhone(s.phone))}`} onEdit={edit(4)} />
      </View>

      <Section title="كود الخصم" icon="badge-percent">
        {s.coupon ? (
          <View className="flex-row items-center gap-3 rounded-2xl border border-mint-200 bg-mint-50 p-3.5">
            <Icon name="badge-percent" size={20} color={colors.mint[600]} />
            <View className="flex-1">
              <Text weight="bold" className="text-sm text-mint-700">
                {ltr(s.coupon)}
              </Text>
              <Text className="text-xs text-mint-700">
                {COUPONS.find((c) => c.code === s.coupon)?.label} · وفّرت {sar(t.discount)}
              </Text>
            </View>
            <Pressable onPress={s.removeCoupon} hitSlop={8} accessibilityRole="button" accessibilityLabel="إزالة الكوبون">
              <Icon name="x" size={18} color={colors.slate[500]} />
            </Pressable>
          </View>
        ) : (
          <>
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Input
                  ltrInput
                  value={s.couponInput}
                  error={!!s.errors.coupon}
                  onChangeText={(v) => {
                    s.set('couponInput', v.toUpperCase());
                    s.clearError('coupon');
                  }}
                  placeholder="أدخل الكود"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  accessibilityLabel="كود الخصم"
                  returnKeyType="done"
                  onSubmitEditing={apply}
                />
              </View>
              <Button label="تطبيق" variant="outline" onPress={apply} disabled={!s.couponInput.trim()} />
            </View>
            <FieldError msg={s.errors.coupon} />
            <View className="flex-row flex-wrap gap-2">
              {COUPONS.map((c) => (
                <Pressable
                  key={c.code}
                  onPress={() => {
                    s.set('couponInput', c.code);
                    s.clearError('coupon');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`استخدام الكود ${c.code}: ${c.label}`}
                  className="flex-row items-center gap-1.5 rounded-full border border-dashed border-mint-500 bg-white px-3 py-1.5"
                >
                  <Icon name="sparkles" size={12} color={colors.mint[600]} />
                  <Text weight="semibold" className="text-[11px] text-mint-700">
                    {ltr(c.code)}
                  </Text>
                  <Text className="text-[11px] text-slate-500">{c.label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </Section>

      <Section title="طريقة الدفع" icon="credit-card">
        <View className="gap-2" accessibilityRole="radiogroup">
          {PAYMENT_METHODS.map((m) => (
            <OptionCard key={m.id} compact active={s.payment === m.id} icon={m.icon} title={m.label} desc={m.desc} onPress={() => s.set('payment', m.id)} />
          ))}
        </View>
        <View className="flex-row items-center gap-2">
          <Icon name="lock-keyhole" size={13} color={colors.slate[500]} />
          <Text className="flex-1 text-[11px] text-slate-500">
            {s.payment === 'cash'
              ? 'تدفع للممارس عند الزيارة نقداً أو عبر جهاز نقاط البيع.'
              : 'دفع آمن ومشفّر عبر بوابة معتمدة من البنك المركزي السعودي (محاكاة في هذا الإصدار).'}
          </Text>
        </View>
      </Section>

      <View className="rounded-3xl bg-snow p-4">
        <PriceLines t={t} coupon={s.coupon} labOnly={labOnly} />
      </View>

      <CheckRow
        checked={s.terms}
        onToggle={() => {
          s.set('terms', !s.terms);
          s.clearError('terms');
        }}
        error={s.errors.terms}
      >
        <Text className="text-[13px] leading-6">
          أوافق على <Text weight="semibold" className="text-[13px] text-brand-600">الشروط والأحكام</Text> وسياسة الإلغاء، وأقرّ بأن الخدمة
          ليست بديلاً عن الطوارئ (اتصل بـ {ltr('997')} في الحالات الطارئة).
        </Text>
      </CheckRow>
    </View>
  );
}
