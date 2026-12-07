import "../global.css";

import { useEffect, useMemo, useState } from "react";
import { DevSettings, I18nManager, Platform, View } from "react-native";
import { Stack, router } from "expo-router";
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
import { IconButton } from "@/components/ui/Button";
import { ToastHost } from "@/components/ui/Toast";
import { UpdateBanner } from "@/components/ui/UpdateBanner";
import { colors, fonts } from "@/constants/theme";
import { useRemoteSync } from "@/hooks/useRemoteSync";
import { useCatalog, useCatalogVersion } from "@/data/remote";
import { cssVars } from "@/constants/palette";
import { vars } from "nativewind";
import { loadCached, startLiveCatalog } from "@/data/liveSync";

/*
 * فرض اتجاه RTL على مستوى التطبيق.
 * في البناء الأصلي يضبطه expo-localization (extra.forcesRTL في app.json) قبل أول تشغيل.
 * في Expo Go قد يلزم إعادة تحميل واحدة بعد أول تفعيل.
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
  useRemoteSync();
  useCatalogVersion();
  const palette = useCatalog((s) => s.palette);
  const themeVars = useMemo(() => vars(cssVars(palette)), [palette]);
  // آخر بيانات محفوظة على الجهاز أولاً (فوري)، ثم الاستماع اللحظي لـ Firestore
  const [cacheReady, setCacheReady] = useState(false);
  useEffect(() => {
    let stop: (() => void) | undefined;
    loadCached().finally(() => setCacheReady(true));
    startLiveCatalog()
      .then((s) => (stop = s))
      .catch(() => undefined);
    return () => stop?.();
  }, []);
  const [loaded, error] = useFonts({
    IBMPlexSansArabic_300Light,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.documentElement.dir = "rtl";
      document.documentElement.lang = "ar";
    }
  }, []);

  useEffect(() => {
    if ((loaded || error) && cacheReady)
      SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error, cacheReady]);

  if ((!loaded && !error) || !cacheReady) return null;

  return (
    <SafeAreaProvider>
      <View style={[{ flex: 1 }, themeVars]}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTitleStyle: {
              fontFamily: fonts.bold,
              color: colors.navy[900],
            },
            headerTintColor: colors.navy[900],
            headerBackButtonDisplayMode: "minimal",
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.white },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="booking"
            options={{ presentation: "modal", headerShown: false }}
          />
          <Stack.Screen
            name="report/[id]"
            options={{
              title: "التقرير الطبي",
              // على الويب لا يُعكس سهم الرجوع تلقائياً مع RTL، فنعرض سهماً يشير لليمين
              ...(Platform.OS === "web"
                ? {
                    headerLeft: () => (
                      <View style={{ marginHorizontal: 12 }}>
                        <IconButton
                          icon="arrow-right"
                          label="رجوع"
                          onPress={() =>
                            router.canGoBack()
                              ? router.back()
                              : router.replace("/health")
                          }
                          size={36}
                        />
                      </View>
                    ),
                  }
                : null),
            }}
          />
          <Stack.Screen
            name="payment-result"
            options={{ headerShown: false, animation: "none" }}
          />
        </Stack>
        <ToastHost />
        <UpdateBanner />
      </View>
    </SafeAreaProvider>
  );
}
