import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { LabPackageCard } from '@/components/services/LabPackageCard';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors, fonts } from '@/constants/theme';
import { LAB_GROUPS, LAB_HIGHLIGHTS, LAB_SORTS, PRICING, type LabSort } from '@/data/wateenData';
import { sar } from '@/utils/format';
import type { LabGroupId } from '@/data/types';
import { useCartStore } from '@/store/cartStore';
import { filterLabTests, labGroupCount, resultsLabel } from '@/utils/lab';
import { useCatalogVersion } from '@/data/remote';

const WEB_NO_OUTLINE = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

function AddToggle({ id, name }: { id: string; name: string }) {
  const inCart = useCartStore((s) => s.ids.includes(id));
  const toggle = useCartStore((s) => s.toggle);
  return (
    <Pressable
      onPress={() => {
        const added = toggle(id);
        toast(added ? `تمت إضافة «${name}» إلى الحاسبة` : `تمت إزالة «${name}»`, added ? 'success' : 'info');
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: inCart }}
      accessibilityLabel={inCart ? `إزالة ${name} من الحاسبة` : `أضف ${name} إلى الحاسبة`}
      className={`h-10 flex-row items-center gap-1.5 rounded-xl px-4 ${inCart ? 'bg-mint-50' : 'bg-navy-900'}`}
    >
      <Icon name={inCart ? 'check' : 'plus'} size={16} color={inCart ? colors.mint[700] : colors.white} />
      <Text weight="semibold" className={`text-sm ${inCart ? 'text-mint-700' : 'text-white'}`}>
        {inCart ? 'مضاف' : 'أضف'}
      </Text>
    </Pressable>
  );
}

/** كتالوج المختبر التفاعلي: بحث، فلترة بالفئة، ترتيب، وإضافة للحاسبة */
export function LabCatalog() {
  const catalogVersion = useCatalogVersion();
  const [group, setGroup] = useState<LabGroupId>('all');
  const [sort, setSort] = useState<LabSort>('popular');
  const [query, setQuery] = useState('');
  const cartIds = useCartStore((s) => s.ids);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- البيانات تُحدَّث في مكانها؛ الإصدار يبطل الذاكرة
  const list = useMemo(() => filterLabTests(group, query, sort), [group, query, sort, catalogVersion]);

  return (
    <View className="gap-4">
      <View>
        <Text weight="semibold" className="text-xs text-mint-600">
          المختبر المنزلي
        </Text>
        <Text weight="bold" className="mt-1 text-xl leading-8">
          ابنِ باقة تحاليلك واعرف السعر فوراً
        </Text>
        <Text className="mt-1 text-[13px] leading-6 text-slate-600">
          تحسب الحاسبة الإجمالي شاملاً رسوم سحب العينة. السحب المنزلي مجاني للطلبات من {sar(PRICING.LAB_FREE_THRESHOLD)} فأكثر.
        </Text>
      </View>

      <View className="flex-row gap-2">
        {LAB_HIGHLIGHTS.map((h) => (
          <View key={h.title} className="flex-1 rounded-2xl border border-slate-200 bg-white p-3">
            <Icon name={h.icon} size={18} color={colors.mint[600]} />
            <Text weight="semibold" className="mt-1.5 text-[13px]">
              {h.title}
            </Text>
            <Text className="text-[11px] text-slate-500">{h.sub}</Text>
          </View>
        ))}
      </View>

      {/* البحث */}
      <View className="flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3">
        <Icon name="search" size={18} color={colors.slate[400]} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث بالعربي أو الإنجليزي (مثال: HbA1c، فيريتين)…"
          placeholderTextColor={colors.slate[400]}
          accessibilityLabel="ابحث في التحاليل"
          returnKeyType="search"
          className="h-12 flex-1 text-sm text-navy-900"
          style={[{ fontFamily: fonts.regular }, WEB_NO_OUTLINE]}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="مسح البحث" accessibilityRole="button">
            <Icon name="x" size={16} color={colors.slate[400]} />
          </Pressable>
        )}
      </View>

      {/* الفئات */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" accessibilityRole="tablist" style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {LAB_GROUPS.map((g) => (
          <Chip key={g.id} label={g.label} icon={g.icon} count={labGroupCount(g.id)} active={g.id === group} onPress={() => setGroup(g.id)} />
        ))}
      </ScrollView>

      {/* الترتيب */}
      <View className="flex-row flex-wrap items-center gap-2">
        <View className="flex-row items-center gap-1">
          <Icon name="list-checks" size={14} color={colors.slate[500]} />
          <Text className="text-xs text-slate-500">ترتيب:</Text>
        </View>
        {LAB_SORTS.map((s) => (
          <Pressable
            key={s.id}
            onPress={() => setSort(s.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: s.id === sort }}
            className={`rounded-full px-3 py-1.5 ${s.id === sort ? 'bg-brand-50' : 'bg-transparent'}`}
          >
            <Text weight={s.id === sort ? 'semibold' : 'regular'} className={`text-xs ${s.id === sort ? 'text-brand-700' : 'text-slate-500'}`}>
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="text-[13px] text-slate-500" accessibilityLiveRegion="polite">
        {resultsLabel(list.length)}
        {query.trim() ? ` لـ «${query.trim()}»` : ''}
      </Text>

      {list.length ? (
        list.map((t) => (
          <View key={t.id} className={`rounded-3xl ${cartIds.includes(t.id) ? 'border-2 border-mint-500' : ''}`}>
            <LabPackageCard t={t} action={<AddToggle id={t.id} name={t.name} />} />
          </View>
        ))
      ) : (
        <View className="items-center rounded-3xl border border-dashed border-slate-300 bg-white p-8">
          <Icon name="search-x" size={28} color={colors.slate[300]} />
          <Text weight="semibold" className="mt-3 text-sm">
            لا توجد تحاليل مطابقة
          </Text>
          <Text className="mt-1 text-center text-xs text-slate-500">جرّب البحث باسم آخر أو اختر فئة «الكل».</Text>
          <Button
            label="إعادة ضبط البحث"
            variant="outline"
            size="sm"
            className="mt-4"
            onPress={() => {
              setQuery('');
              setGroup('all');
            }}
          />
        </View>
      )}
    </View>
  );
}
