import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { FastingAlert } from '@/components/lab/FastingAlert';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { PRICING } from '@/data/wateenData';
import { useBookingStore } from '@/store/bookingStore';
import { countLabel, hour12, isoDate, monthName, sar, slotLabel, weekdayShort } from '@/utils/format';
import { maxFastingHours } from '@/utils/pricing';
import { expressAvailable, slotHoursFor, isFastingFriendlyHour, nextDays, openSlotsCount, slotState } from '@/utils/schedule';
import { FieldError, Section, StepTitle } from './Form';
import { useCatalogVersion } from '@/data/remote';

const slotsLabel = (n: number) => (n ? countLabel(n, 'نافذة واحدة', 'نافذتان', 'نوافذ', 'نافذة') : 'مكتمل');

/** الخطوة 3: زيارة عاجلة أو يوم ونافذة زمنية خلال 14 يوماً */
export function StepSchedule() {
  const catalogVersion = useCatalogVersion();
  const s = useBookingStore(
    useShallow((x) => ({
      express: x.express,
      date: x.date,
      hour: x.hour,
      itemIds: x.itemIds,
      errors: x.errors,
      set: x.set,
      selectDate: x.selectDate,
      toggleExpress: x.toggleExpress,
      clearError: x.clearError,
    })),
  );
  const [now] = useState(() => new Date());
  // eslint-disable-next-line react-hooks/exhaustive-deps -- البيانات تُحدَّث في مكانها؛ الإصدار يبطل الذاكرة
  const days = useMemo(() => nextDays(PRICING.BOOKING_DAYS_AHEAD, now), [now, catalogVersion]);
  const canExpress = expressAvailable(now);
  const fasting = maxFastingHours(s.itemIds);

  return (
    <View className="gap-6">
      <StepTitle title="متى تناسبك الزيارة؟" subtitle="اختر زيارة عاجلة أو حدّد يوماً ونافذة زمنية مدتها ساعة." />

      {/* الزيارة العاجلة */}
      <Pressable
        onPress={s.toggleExpress}
        disabled={!canExpress}
        accessibilityRole="switch"
        accessibilityState={{ checked: s.express, disabled: !canExpress }}
        accessibilityLabel={`زيارة عاجلة خلال 90 دقيقة، رسوم إضافية ${sar(PRICING.EXPRESS_FEE)}`}
        className={`flex-row items-center gap-3 rounded-3xl border-2 p-4 ${
          s.express ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'
        } ${canExpress ? '' : 'opacity-60'}`}
      >
        <View className={`h-12 w-12 items-center justify-center rounded-2xl ${s.express ? 'bg-amber-400' : 'bg-amber-50'}`}>
          <Icon name="zap" size={22} color={s.express ? colors.white : colors.amber[600]} />
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text weight="bold" className="text-[15px]">
              زيارة عاجلة
            </Text>
            <View className="rounded-full bg-amber-400/20 px-2 py-0.5">
              <Text weight="semibold" className="text-[11px] text-amber-800">
                + {sar(PRICING.EXPRESS_FEE)}
              </Text>
            </View>
          </View>
          <Text className="mt-0.5 text-xs leading-5 text-slate-500">
            {canExpress
              ? 'يصلك أقرب ممارس متاح خلال 90 دقيقة'
              : `متاحة يومياً من ${hour12(PRICING.EXPRESS_FROM_HOUR)} حتى ${hour12(PRICING.EXPRESS_TO_HOUR)} — اختر موعداً مجدولاً`}
          </Text>
        </View>
        <View className={`h-7 w-12 justify-center rounded-full px-0.5 ${s.express ? 'items-start bg-amber-400' : 'items-end bg-slate-200'}`}>
          <View className="h-6 w-6 rounded-full bg-white" />
        </View>
      </Pressable>

      {s.express && fasting > 0 && (
        <View className="flex-row items-start gap-2 rounded-2xl bg-amber-50 p-3">
          <Icon name="triangle-alert" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-xs leading-5 text-amber-800">
            طلبك يتضمن تحاليل تتطلب الصيام. اختر الزيارة العاجلة فقط إذا كنت صائماً الآن، وإلا فاختر موعداً صباحياً.
          </Text>
        </View>
      )}

      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-slate-200" />
        <Text className="text-xs text-slate-400">أو اختر موعداً مجدولاً</Text>
        <View className="h-px flex-1 bg-slate-200" />
      </View>

      <Section title="اختر اليوم" icon="calendar-days">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" className="-mx-4 px-4" style={{ flexGrow: 0 }}>
          {days.map((d, i) => {
            const iso = isoDate(d);
            const open = openSlotsCount(iso, now);
            const active = !s.express && s.date === iso;
            const off = open === 0;
            return (
              <Pressable
                key={iso}
                disabled={off}
                onPress={() => s.selectDate(iso)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active, disabled: off }}
                accessibilityLabel={`${i === 0 ? 'اليوم' : i === 1 ? 'غداً' : weekdayShort(d)} ${d.getDate()} ${monthName(d)}، ${slotsLabel(open)}`}
                className={`w-[76px] items-center gap-0.5 rounded-2xl border-2 py-3 ${
                  active ? 'border-navy-900 bg-navy-900' : 'border-slate-200 bg-white'
                } ${off ? 'opacity-40' : ''}`}
              >
                <Text weight="medium" className={`text-[11px] ${active ? 'text-white/70' : 'text-slate-500'}`}>
                  {i === 0 ? 'اليوم' : i === 1 ? 'غداً' : weekdayShort(d)}
                </Text>
                <Text weight="bold" className={`text-xl ${active ? 'text-white' : 'text-navy-900'}`}>
                  {d.getDate()}
                </Text>
                <Text className={`text-[11px] ${active ? 'text-white/80' : 'text-slate-500'}`}>{monthName(d)}</Text>
                <Text weight="medium" className={`mt-1 text-[10px] ${active ? 'text-mint-200' : off ? 'text-red-500' : 'text-mint-600'}`}>
                  {slotsLabel(open)}
                </Text>
              </Pressable>
            );
          })}
          <View className="w-6" />
        </ScrollView>
        <FieldError msg={s.express ? undefined : s.errors.date} />
      </Section>

      {!s.express && s.date && (
        <Section title="النافذة الزمنية" icon="clock">
          <FastingAlert hours={fasting} />
          <View className="flex-row flex-wrap justify-between gap-y-2" accessibilityRole="radiogroup">
            {slotHoursFor(s.date).map((h) => {
              const st = slotState(s.date, h, now);
              const active = s.hour === h;
              const off = st !== 'open';
              const sunrise = fasting > 0 && isFastingFriendlyHour(h);
              return (
                <Pressable
                  key={h}
                  disabled={off}
                  onPress={() => {
                    s.set('hour', h);
                    s.clearError('time');
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active, disabled: off }}
                  accessibilityLabel={`${slotLabel(h)}${off ? (st === 'past' ? '، غير متاح' : '، مكتمل') : ''}${sunrise ? '، مناسب للصيام' : ''}`}
                  style={{ width: '32%' }}
                  className={`items-center gap-0.5 rounded-xl border py-2.5 ${
                    active ? 'border-mint-500 bg-mint-500' : off ? 'border-slate-100 bg-slate-100' : 'border-slate-200 bg-white'
                  }`}
                >
                  <View className="flex-row items-center gap-1">
                    {sunrise && <Icon name="sunrise" size={13} color={active ? colors.white : colors.amber[600]} />}
                    <Text weight="semibold" className={`text-[13px] ${active ? 'text-white' : off ? 'text-slate-400 line-through' : 'text-navy-900'}`}>
                      {hour12(h)}
                    </Text>
                  </View>
                  <Text className={`text-[10px] ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    {off ? (st === 'past' ? 'انتهى' : 'مكتمل') : `حتى ${hour12(h + 1)}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <FieldError msg={s.errors.time} />
          {fasting > 0 && (
            <View className="flex-row items-center gap-1.5">
              <Icon name="sunrise" size={13} color={colors.amber[600]} />
              <Text className="text-[11px] text-slate-500">نوافذ صباحية مناسبة للتحاليل التي تتطلب صياماً</Text>
            </View>
          )}
          {fasting > 0 && s.hour !== null && !isFastingFriendlyHour(s.hour) && (
            <View className="flex-row items-start gap-2 rounded-2xl bg-amber-50 p-3">
              <Icon name="triangle-alert" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
              <Text className="flex-1 text-xs leading-5 text-amber-800">
                اخترت موعداً بعد العاشرة صباحاً. تأكد من إكمال ساعات الصيام قبل الموعد، أو اختر نافذة صباحية.
              </Text>
            </View>
          )}
        </Section>
      )}

      <View className="flex-row items-start gap-2 rounded-2xl bg-snow p-3">
        <Icon name="info" size={15} color={colors.slate[500]} style={{ marginTop: 2 }} />
        <Text className="flex-1 text-xs leading-5 text-slate-600">
          الإلغاء أو التعديل مجاني حتى {PRICING.CANCEL_FREE_HOURS} ساعات قبل الموعد، وبعدها تُحتسب رسوم {sar(PRICING.CANCEL_LATE_FEE)}.
        </Text>
      </View>
    </View>
  );
}
