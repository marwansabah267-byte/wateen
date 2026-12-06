import { useMemo, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors, fonts, shadows } from '@/constants/theme';
import { CATEGORIES, QUICK_SEARCH_TAGS } from '@/data/wateenData';
import { sar } from '@/utils/format';
import { openBooking } from '@/utils/navigation';
import { searchItems } from '@/utils/search';
import { useCatalogVersion } from '@/data/remote';

const WEB_NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

/** بحث ذكي فوري مع تطبيع الحروف العربية ووسوم سريعة */
export function SmartSearch() {
  const catalogVersion = useCatalogVersion();
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- البيانات تُحدَّث في مكانها؛ الإصدار يبطل الذاكرة
  const results = useMemo(() => searchItems(q, 6), [q, catalogVersion]);
  const show = q.trim().length > 0;

  return (
    <View>
      <View
        className={`flex-row items-center gap-2 rounded-2xl border bg-white px-3 ${focused ? 'border-mint-500' : 'border-slate-200'}`}
        style={shadows.soft}
      >
        <Icon name="search" size={20} color={colors.slate[400]} />
        <TextInput
          value={q}
          onChangeText={setQ}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="ابحث عن تحليل، طبيب، أو خدمة تمريض…"
          placeholderTextColor={colors.slate[400]}
          returnKeyType="search"
          onSubmitEditing={() => results[0] && openBooking({ itemIds: [results[0].id] })}
          accessibilityLabel="ابحث عن خدمة أو تحليل"
          className="h-14 flex-1 text-[15px] text-navy-900"
          style={[{ fontFamily: fonts.regular }, WEB_NO_OUTLINE]}
        />
        {show && (
          <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityLabel="مسح البحث" accessibilityRole="button">
            <Icon name="x" size={18} color={colors.slate[400]} />
          </Pressable>
        )}
      </View>

      {show && (
        <View className="mt-2 rounded-2xl border border-slate-200 bg-white p-1.5" style={shadows.lift} accessibilityRole="list">
          {results.length ? (
            <>
              {results.map((i) => (
                <Pressable
                  key={i.id}
                  onPress={() => openBooking({ itemIds: [i.id] })}
                  accessibilityRole="button"
                  accessibilityLabel={`${i.name}، ${sar(i.price)}، احجز الآن`}
                  className="flex-row items-center gap-3 rounded-xl p-2.5 active:bg-snow"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
                    <Icon name={CATEGORIES[i.cat].icon} size={18} color={colors.brand[700]} />
                  </View>
                  <View className="flex-1">
                    <Text weight="semibold" className="text-sm" numberOfLines={1}>
                      {i.name}
                    </Text>
                    <Text className="text-xs text-slate-500" numberOfLines={1}>
                      {CATEGORIES[i.cat].label} · {i.kind === 'lab' ? `النتيجة خلال ${i.tat}` : i.duration}
                    </Text>
                  </View>
                  <Text weight="bold" className="text-sm">
                    {sar(i.price)}
                  </Text>
                </Pressable>
              ))}
              <Text className="px-3 pb-1 pt-1.5 text-[11px] text-slate-400">اضغط على أي نتيجة لبدء الحجز مباشرة</Text>
            </>
          ) : (
            <View className="items-center p-5">
              <Icon name="search-x" size={24} color={colors.slate[300]} />
              <Text className="mt-2 text-center text-sm text-slate-500">
                لا توجد نتائج مطابقة لـ «{q.trim()}». جرّب كلمة أخرى مثل «سكر» أو «جروح».
              </Text>
            </View>
          )}
        </View>
      )}

      <View className="mt-3 flex-row flex-wrap items-center gap-2">
        <Text className="text-[13px] text-slate-500">الأكثر طلباً:</Text>
        {QUICK_SEARCH_TAGS.map((t) => (
          <Pressable
            key={t.label}
            onPress={() => setQ(t.query)}
            accessibilityRole="button"
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5"
          >
            <Text className="text-[13px] text-slate-700">{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
