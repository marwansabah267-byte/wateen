import { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { FastingAlert } from '@/components/lab/FastingAlert';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { ALL_ITEMS, CATEGORIES, CATEGORY_ORDER } from '@/data/wateenData';
import type { BookableItem } from '@/data/types';
import { useBookingStore } from '@/store/bookingStore';
import { itemsCount, sar } from '@/utils/format';
import { fastingLabel, maxFastingHours } from '@/utils/pricing';
import { matchesQuery } from '@/utils/search';
import { FieldError, Input, StepTitle } from './Form';
import { useCatalogVersion } from '@/data/remote';

function ItemRow({ item, selected, onToggle }: { item: BookableItem; selected: boolean; onToggle: () => void }) {
  const meta = item.kind === 'lab' ? `${fastingLabel(item.fasting)} · النتيجة ${item.tat}` : item.duration;
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${item.name}، ${sar(item.price)}`}
      className={`flex-row items-center gap-3 rounded-2xl border-2 bg-white p-3.5 ${selected ? 'border-mint-500' : 'border-slate-100'}`}
    >
      <View className={`h-11 w-11 items-center justify-center rounded-xl ${selected ? 'bg-mint-50' : 'bg-brand-50'}`}>
        <Icon name={item.icon} size={20} color={selected ? colors.mint[600] : colors.brand[600]} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text weight="semibold" className="text-sm" numberOfLines={2}>
          {item.name}
        </Text>
        <Text className="text-[11px] text-slate-500" numberOfLines={1}>
          {meta}
        </Text>
        <View className="mt-0.5 flex-row items-center gap-2">
          <Text weight="bold" className="text-sm">
            {sar(item.price)}
          </Text>
          {item.oldPrice ? <Text className="text-[11px] text-slate-400 line-through">{sar(item.oldPrice)}</Text> : null}
          {item.kind === 'service' && item.requiresPrescription ? (
            <Text className="text-[11px] text-amber-700">· يتطلب وصفة طبية</Text>
          ) : null}
        </View>
      </View>
      <View className={`h-6 w-6 items-center justify-center rounded-lg border-2 ${selected ? 'border-mint-500 bg-mint-500' : 'border-slate-300'}`}>
        {selected && <Icon name="check" size={14} color={colors.white} strokeWidth={3} />}
      </View>
    </Pressable>
  );
}

/** الخطوة 1: اختيار خدمة أو أكثر مع البحث والتصفية */
export function StepServices() {
  const catalogVersion = useCatalogVersion();
  const { itemIds, filter, query, error, set, toggleItem } = useBookingStore(
    useShallow((s) => ({ itemIds: s.itemIds, filter: s.filter, query: s.query, error: s.errors.items, set: s.set, toggleItem: s.toggleItem })),
  );

  const list = useMemo(
    () => ALL_ITEMS.filter((i) => (filter === 'all' || i.cat === filter) && (!query.trim() || matchesQuery(i, query))),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- البيانات تُحدَّث في مكانها؛ الإصدار يبطل الذاكرة
    [filter, query, catalogVersion],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 };
    for (const i of ALL_ITEMS) {
      if (query.trim() && !matchesQuery(i, query)) continue;
      c.all += 1;
      c[i.cat] = (c[i.cat] ?? 0) + 1;
    }
    return c;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- البيانات تُحدَّث في مكانها؛ الإصدار يبطل الذاكرة
  }, [query, catalogVersion]);
  const fasting = maxFastingHours(itemIds);

  return (
    <View className="gap-4">
      <StepTitle title="ما الخدمة التي تحتاجها؟" subtitle="يمكنك اختيار أكثر من خدمة في الزيارة نفسها، مثل زيارة طبيب مع تحاليل." />

      <Input
        icon="search"
        value={query}
        onChangeText={(v) => set('query', v)}
        placeholder="ابحث عن خدمة أو تحليل…"
        accessibilityLabel="ابحث عن خدمة"
        returnKeyType="search"
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" className="-mx-4 px-4" style={{ flexGrow: 0 }}>
        <Chip label="الكل" active={filter === 'all'} count={counts.all} onPress={() => set('filter', 'all')} />
        {CATEGORY_ORDER.map((c) => (
          <Chip
            key={c}
            label={CATEGORIES[c].label}
            icon={CATEGORIES[c].icon}
            active={filter === c}
            count={counts[c] ?? 0}
            onPress={() => set('filter', c)}
          />
        ))}
        <View className="w-6" />
      </ScrollView>

      {itemIds.length > 0 && (
        <View className="flex-row items-center gap-2 rounded-2xl bg-mint-50 px-3.5 py-2.5">
          <Icon name="circle-check" size={16} color={colors.mint[600]} />
          <Text weight="semibold" className="flex-1 text-[13px] text-mint-700">
            اخترت {itemsCount(itemIds.length)}
          </Text>
          <Pressable onPress={() => set('itemIds', [])} hitSlop={8} accessibilityRole="button">
            <Text weight="medium" className="text-xs text-slate-500 underline">
              إلغاء الكل
            </Text>
          </Pressable>
        </View>
      )}
      <FieldError msg={error} />
      <FastingAlert hours={fasting} />

      <View className="gap-2.5">
        {list.map((i) => (
          <ItemRow key={i.id} item={i} selected={itemIds.includes(i.id)} onToggle={() => toggleItem(i.id)} />
        ))}
        {!list.length && (
          <View className="items-center gap-2 rounded-2xl bg-white p-8">
            <Icon name="search-x" size={28} color={colors.slate[400]} />
            <Text weight="semibold">لا توجد نتائج مطابقة</Text>
            <Text className="text-center text-xs text-slate-500">جرّب كلمة أخرى أو اختر «الكل»</Text>
          </View>
        )}
      </View>
    </View>
  );
}
