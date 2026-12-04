import { View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { CATEGORIES, CATEGORY_ORDER } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';

/** تبويبات التخصصات الخمسة — صفوف ملتفّة حتى يبقى كل تبويب ظاهراً */
export function CategoryTabs({ active, onChange }: { active: CategoryId; onChange: (c: CategoryId) => void }) {
  return (
    <View className="flex-row flex-wrap gap-2 px-5" accessibilityRole="tablist">
      {CATEGORY_ORDER.map((id) => (
        <Chip key={id} label={CATEGORIES[id].label} icon={CATEGORIES[id].icon} active={id === active} onPress={() => onChange(id)} />
      ))}
    </View>
  );
}
