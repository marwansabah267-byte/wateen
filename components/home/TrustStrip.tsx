import { ScrollView, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { TRUST_STRIP } from '@/data/wateenData';

export function TrustStrip() {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-5">
      {TRUST_STRIP.map((t) => (
        <View key={t.text} className="flex-row items-center gap-2 rounded-full bg-snow px-3 py-2">
          <Icon name={t.icon} size={16} color={colors.brand[700]} />
          <Text weight="medium" className="text-xs text-slate-600">
            {t.text}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
