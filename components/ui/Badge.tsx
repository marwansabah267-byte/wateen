import { View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

const TONES = {
  mint: { box: 'bg-mint-50', text: 'text-mint-700', icon: '#047857' },
  brand: { box: 'bg-brand-50', text: 'text-brand-700', icon: '#1E3A8A' },
  amber: { box: 'bg-amber-50', text: 'text-amber-700', icon: '#B45309' },
  slate: { box: 'bg-slate-100', text: 'text-slate-600', icon: '#475569' },
  red: { box: 'bg-red-50', text: 'text-red-600', icon: '#DC2626' },
  glass: { box: 'bg-white/15', text: 'text-white', icon: '#FFFFFF' },
} as const;

export type BadgeTone = keyof typeof TONES;

export function Badge({ label, tone = 'mint', icon }: { label: string; tone?: BadgeTone; icon?: IconName }) {
  const t = TONES[tone];
  return (
    <View className={`flex-row items-center gap-1 self-start rounded-full px-2.5 py-1 ${t.box}`}>
      {icon && <Icon name={icon} size={12} color={t.icon} />}
      <Text weight="semibold" className={`text-[11px] ${t.text}`}>
        {label}
      </Text>
    </View>
  );
}
