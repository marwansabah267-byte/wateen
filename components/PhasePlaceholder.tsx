import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';

interface Props {
  icon: IconName;
  title: string;
  phase: number;
  bullets: string[];
  children?: React.ReactNode;
}

/** شاشة مؤقتة تُستبدل في المرحلة المذكورة. */
export function PhasePlaceholder({ icon, title, phase, bullets, children }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-snow" edges={['top']}>
      <ScrollView contentContainerClassName="p-5 gap-4">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-navy-900">
            <Icon name={icon} color={colors.white} size={22} />
          </View>
          <View className="flex-1">
            <Text weight="bold" className="text-xl">{title}</Text>
            <Text className="text-xs text-slate-500">تُبنى في المرحلة {phase}</Text>
          </View>
        </View>
        <View className="gap-2.5 rounded-3xl border border-slate-200 bg-white p-5">
          {bullets.map((b) => (
            <View key={b} className="flex-row items-start gap-2">
              <Icon name="check" size={16} color={colors.mint[600]} style={{ marginTop: 3 }} />
              <Text className="flex-1 text-sm leading-6 text-slate-600">{b}</Text>
            </View>
          ))}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
