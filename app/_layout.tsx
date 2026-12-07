import "../global.css";

import { useEffect } from "react";
import { DevSettings, I18nManager, Platform, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  IBMPlexSansArabic_300Light,
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from "@expo-google-fonts/ibm-plex-sans-arabic";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ToastHost } from "@/components/ui/Toast";
import { UpdateBanner } from "@/components/ui/UpdateBanner";
import { colors } from "@/constants/theme";
import { startLive } from "@/data/live";

/*
 * فرض اتجاه RTL على مستوى التطبيق.
 * في البناء الأصلي يضبطه expo-localization (extra.forcesRTL في app.json) قبل أول تشغيل.
 */
if (Platform.OS !== "web") {
  I18nManager.allowRTL(true);
  if (!I18nManager.isRTL) {
    I18nManager.forceRTL(true);
    if (__DEV__) setTimeout(() => DevSettings.reload(), 0);
  }
}

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    IBMPlexSansArabic_300Light,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  useEffect(() => {
    // المحتوى المضمَّن يظهر فوراً؛ تحديثات لوحة الإدارة تصل في الخلفية
    startLive().catch(() => undefined);
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.documentElement.dir = "rtl";
      document.documentElement.lang = "ar";
    }
  }, []);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
        <ToastHost />
        <UpdateBanner />
      </View>
    </SafeAreaProvider>
  );
}
