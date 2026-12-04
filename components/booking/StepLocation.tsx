import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { ADDRESS_TYPES, CITIES, CITIES_BY_NAME } from '@/data/wateenData';
import { useBookingStore } from '@/store/bookingStore';
import { locateUser } from '@/utils/geo';
import { Field, FieldError, Input, Section, StepTitle } from './Form';

function Pill({ label, sub, active, onPress }: { label: string; sub?: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      className={`rounded-2xl border px-3.5 py-2.5 ${active ? 'border-navy-900 bg-navy-900' : 'border-slate-200 bg-white'}`}
    >
      <Text weight="semibold" className={`text-[13px] ${active ? 'text-white' : 'text-navy-800'}`}>
        {label}
      </Text>
      {sub ? <Text className={`text-[10px] ${active ? 'text-white/70' : 'text-slate-500'}`}>{sub}</Text> : null}
    </Pressable>
  );
}

/** الخطوة 2: الموقع (GPS + المدينة والحي + تفاصيل العنوان) */
export function StepLocation() {
  const s = useBookingStore(
    useShallow((x) => ({
      gps: x.gps,
      city: x.city,
      district: x.district,
      addressType: x.addressType,
      street: x.street,
      building: x.building,
      accessNote: x.accessNote,
      errors: x.errors,
      set: x.set,
      patch: x.patch,
      setCity: x.setCity,
      clearError: x.clearError,
    })),
  );
  const [locating, setLocating] = useState(false);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);
  const city = CITIES_BY_NAME[s.city];

  const useGps = async () => {
    setLocating(true);
    setGpsMsg(null);
    const res = await locateUser();
    setLocating(false);
    if (res === 'denied') {
      setGpsMsg('لم يُسمح بالوصول إلى الموقع. يمكنك تفعيله من الإعدادات أو اختيار المدينة والحي يدوياً.');
      return;
    }
    if (res === 'unavailable') {
      setGpsMsg('تعذّر تحديد موقعك حالياً. تأكد من تشغيل خدمة الموقع أو اختر المدينة والحي يدوياً.');
      return;
    }
    const p: Parameters<typeof s.patch>[0] = { gps: res.coords };
    if (res.city) {
      p.city = res.city;
      p.district = res.district ?? '';
      s.clearError('city');
      if (res.district) s.clearError('district');
    }
    s.patch(p);
    toast(res.city ? `تم تحديد موقعك في ${res.city}${res.district ? ` — ${res.district}` : ''}` : 'تم حفظ إحداثيات موقعك، اختر المدينة والحي', 'success');
  };

  return (
    <View className="gap-6">
      <StepTitle title="أين ستكون الزيارة؟" subtitle="نغطي 6 مدن رئيسية. حدّد موقعك بدقة ليصل الممارس في الوقت المحدد." />

      <View className="gap-2">
        <Pressable
          onPress={useGps}
          disabled={locating}
          accessibilityRole="button"
          accessibilityLabel="استخدم موقعي الحالي"
          className={`flex-row items-center gap-3 rounded-2xl border-2 border-dashed p-4 ${s.gps ? 'border-mint-500 bg-mint-50' : 'border-brand-200 bg-brand-50'}`}
        >
          <View className={`h-11 w-11 items-center justify-center rounded-xl ${s.gps ? 'bg-mint-500' : 'bg-brand-600'}`}>
            {locating ? <ActivityIndicator color={colors.white} /> : <Icon name={s.gps ? 'map-pin-check' : 'locate-fixed'} size={20} color={colors.white} />}
          </View>
          <View className="flex-1">
            <Text weight="semibold" className="text-sm">
              {locating ? 'جارٍ تحديد موقعك…' : s.gps ? 'تم تحديد موقعك عبر GPS' : 'استخدم موقعي الحالي'}
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500">
              {s.gps ? ltr(`${s.gps.lat.toFixed(5)}, ${s.gps.lng.toFixed(5)}`) : 'تحديد دقيق يساعد الممارس على الوصول أسرع'}
            </Text>
          </View>
          {s.gps && !locating && <Text className="text-xs text-brand-600 underline">تحديث</Text>}
        </Pressable>
        {gpsMsg && (
          <View className="flex-row items-start gap-2 rounded-xl bg-amber-50 p-3">
            <Icon name="triangle-alert" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
            <Text className="flex-1 text-xs leading-5 text-amber-800">{gpsMsg}</Text>
          </View>
        )}
      </View>

      <Section title="المدينة" icon="map-pin">
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
          {CITIES.map((c) => (
            <Pill key={c.name} label={c.name} sub={`الوصول ${c.eta}`} active={s.city === c.name} onPress={() => s.setCity(c.name)} />
          ))}
        </View>
        <FieldError msg={s.errors.city} />
      </Section>

      {city && (
        <Section title={`الحي في ${city.name}`} icon="house">
          <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
            {city.districts.map((d) => (
              <Pill
                key={d}
                label={d}
                active={s.district === d}
                onPress={() => {
                  s.set('district', d);
                  s.clearError('district');
                }}
              />
            ))}
          </View>
          <FieldError msg={s.errors.district} />
          <Text className="text-[11px] text-slate-500">حيّك غير موجود؟ اتصل بنا وسنؤكد التغطية خلال دقائق.</Text>
        </Section>
      )}
      {!city && s.errors.district && <FieldError msg={s.errors.district} />}

      <Section title="تفاصيل العنوان" icon="clipboard-check">
        <View className="flex-row gap-2">
          {ADDRESS_TYPES.map((a) => (
            <View key={a.id} className="flex-1">
              <Pressable
                onPress={() => s.set('addressType', a.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: s.addressType === a.id }}
                className={`items-center gap-1.5 rounded-2xl border-2 py-3 ${s.addressType === a.id ? 'border-mint-500 bg-mint-50' : 'border-slate-200 bg-white'}`}
              >
                <Icon name={a.icon} size={20} color={s.addressType === a.id ? colors.mint[600] : colors.slate[500]} />
                <Text weight="medium" className="text-xs">
                  {a.label}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
        <Field label="اسم الشارع" error={s.errors.street}>
          <Input
            icon="map-pin"
            value={s.street}
            error={!!s.errors.street}
            onChangeText={(v) => {
              s.set('street', v);
              s.clearError('street');
            }}
            placeholder="مثال: شارع الأمير محمد بن سعد"
            accessibilityLabel="اسم الشارع"
            autoComplete="street-address"
          />
        </Field>
        <Field label="رقم المبنى / الشقة" optional>
          <Input
            icon="house"
            value={s.building}
            onChangeText={(v) => s.set('building', v)}
            placeholder="مثال: فيلا 12، أو عمارة 4 شقة 7"
            accessibilityLabel="رقم المبنى أو الشقة"
          />
        </Field>
        <Field label="ملاحظات للوصول" optional hint="مثل: البوابة الخلفية، أو اتصل عند الوصول">
          <Input
            multiline
            value={s.accessNote}
            onChangeText={(v) => s.set('accessNote', v)}
            placeholder="أي تفاصيل تساعد الممارس على الوصول…"
            accessibilityLabel="ملاحظات للوصول"
            maxLength={200}
          />
        </Field>
      </Section>

      <View className="flex-row items-start gap-2 rounded-2xl bg-snow p-3">
        <Icon name="shield-check" size={16} color={colors.mint[600]} style={{ marginTop: 2 }} />
        <Text className="flex-1 text-xs leading-5 text-slate-600">عنوانك محمي ومشفّر، ولا يظهر كاملاً للممارس إلا بعد تأكيد الزيارة.</Text>
      </View>
    </View>
  );
}
