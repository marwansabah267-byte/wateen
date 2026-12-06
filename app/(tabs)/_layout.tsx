import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "@/components/ui/Icon";
import { colors, fonts } from "@/constants/theme";
import { useCatalogVersion, useT } from "@/data/remote";

const TABS: { name: string; textKey: string; icon: IconName }[] = [
  { name: "index", textKey: "tab.home", icon: "house" },
  { name: "services", textKey: "tab.services", icon: "stethoscope" },
  { name: "tracking", textKey: "tab.tracking", icon: "navigation" },
  { name: "health", textKey: "tab.health", icon: "folder-heart" },
  { name: "more", textKey: "tab.more", icon: "menu" },
];

export default function TabsLayout() {
  useCatalogVersion();
  const t = useT();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy[900],
        tabBarInactiveTintColor: colors.slate[400],
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 11,
          lineHeight: 20,
          marginTop: 0,
          paddingBottom: 2,
        },
        tabBarStyle: {
          borderTopColor: colors.slate[200],
          backgroundColor: colors.white,
          height: 64 + bottom,
          paddingTop: 6,
          paddingBottom: bottom,
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.textKey),
            tabBarIcon: ({ color, focused }) => (
              <Icon
                name={tab.icon}
                color={color}
                size={22}
                strokeWidth={focused ? 2.2 : 1.8}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
