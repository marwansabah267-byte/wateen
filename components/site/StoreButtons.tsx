import { Linking, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useContact } from '@/data/live';
import { toast } from '@/components/ui/Toast';
import { Text } from '@/components/ui/Text';

function AppleMark({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path fill={color} d="M16.36 12.64c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.72-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.83-1.23 1.18-2.42 1.2-2.48-.03-.01-2.3-.88-2.32-3.52zM14.18 6.18c.6-.73 1.01-1.74.9-2.75-.87.04-1.92.58-2.54 1.31-.56.64-1.05 1.67-.92 2.66.97.08 1.96-.49 2.56-1.22z" />
    </Svg>
  );
}

function PlayMark() {
  return (
    <Svg width={16} height={18} viewBox="0 0 24 26">
      <Path fill="#34C27A" d="M1 1.5 13.6 13 1 24.5c-.6-.3-1-.9-1-1.7V3.2c0-.8.4-1.4 1-1.7z" />
      <Path fill="#1E8BD0" d="m17.9 9.1-4.3 3.9 4.3 3.9 4.9-2.8c1.4-.8 1.4-1.4 0-2.2z" />
      <Path fill="#FFFFFF" d="M1 1.5c.4-.2.9-.2 1.4.1l15.5 7.5-4.3 3.9z" opacity={0.85} />
      <Path fill="#A9D1EE" d="M13.6 13l4.3 3.9-15.5 7.5c-.5.3-1 .3-1.4.1z" />
    </Svg>
  );
}

/** زرّا تحميل التطبيق. قبل نشر التطبيق في المتجر يظهر «قريباً» بدل الرابط */
export function StoreButtons({ dark, compact }: { dark?: boolean; compact?: boolean }) {
  const { androidUrl, iosUrl } = useContact();
  const items = [
    { key: 'android', label: 'Google Play', hint: 'حمّل من', url: androidUrl, mark: <PlayMark /> },
    { key: 'ios', label: 'App Store', hint: 'حمّل من', url: iosUrl, mark: <AppleMark color={dark ? '#0E1116' : '#FFFFFF'} /> },
  ];
  return (
    <View className="flex-row gap-2">
      {items.map((s) => (
        <Pressable
          key={s.key}
          accessibilityRole="link"
          accessibilityLabel={`${s.hint} ${s.label}`}
          onPress={() => (s.url ? Linking.openURL(s.url) : toast('التطبيق قيد النشر في المتجر، قريباً', 'info'))}
          className={`flex-row items-center gap-2 rounded-xl ${compact ? 'h-10 px-3' : 'h-12 px-4'} ${dark ? 'bg-white' : 'bg-navy-900'}`}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          {s.mark}
          <View>
            <Text className={`text-[10px] leading-3 ${dark ? 'text-slate-500' : 'text-slate-300'}`}>{s.url ? s.hint : 'قريباً على'}</Text>
            <Text weight="semibold" className={`text-[13px] leading-5 ${dark ? 'text-navy-900' : 'text-white'}`}>
              {s.label}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
