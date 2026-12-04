import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@/components/ui/Icon';
import { colors, fonts } from '@/constants/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'الرئيسية', icon: 'house' },
  { name: 'services', title: 'الخدمات', icon: 'stethoscope' },
  { name: 'tracking', title: 'التتبّع', icon: 'navigation' },
  { name: 'health', title: 'ملفي الصحي', icon: 'folder-heart' },
  { name: 'more', title: 'المزيد', icon: 'menu' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy[900],
        tabBarInactiveTintColor: colors.slate[400],
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 20, marginTop: 0, paddingBottom: 2 },
        tabBarStyle: {
          borderTopColor: colors.slate[200],
          backgroundColor: colors.white,
          height: 64 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
        },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ color, focused }) => <Icon name={t.icon} color={color} size={22} strokeWidth={focused ? 2.2 : 1.8} />,
          }}
        />
      ))}
    </Tabs>
  );
}
