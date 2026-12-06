import type { ReactNode } from "react";
import { Image, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { CoverageSection } from "@/components/home/CoverageSection";
import { HomeHeader, LicenseBadge } from "@/components/home/HomeHeader";
import { ServicesBento } from "@/components/home/ServicesBento";
import { SmartSearch } from "@/components/home/SmartSearch";
import { StatsGrid } from "@/components/home/StatsGrid";
import { TeamSection } from "@/components/home/TeamSection";
import { Testimonials } from "@/components/home/Testimonials";
import { TrustStrip } from "@/components/home/TrustStrip";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Text } from "@/components/ui/Text";
import { colors } from "@/constants/theme";
import { CONTACT, HOW_IT_WORKS } from "@/data/wateenData";
import { callNumber, openBooking } from "@/utils/navigation";
import { useCatalog, useCatalogVersion, useMedia, useT } from "@/data/remote";
import { resolveHomeSections, type HomeSectionKey } from "@/constants/texts";

export default function HomeScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const t = useT();
  const cover = useMedia("cover");
  const sectionsCfg = useCatalog((s) => s.site.homeSections);
  const order = resolveHomeSections(sectionsCfg);

  const sections: Record<HomeSectionKey, () => ReactNode> = {
    search: () => (
      <View className="-mt-1 bg-white px-5 pb-5">
        <SmartSearch />
      </View>
    ),
    stats: () => (
      <View className="px-5">
        <StatsGrid />
      </View>
    ),
    trust: () => <TrustStrip />,
    services: () => (
      <View className="gap-4 px-5">
        <SectionHeader
          eyebrow={t("home.servicesEyebrow")}
          title={t("home.servicesTitle")}
          actionLabel={t("home.servicesAction")}
          onAction={() => router.navigate("/services")}
        />
        <ServicesBento />
      </View>
    ),
    how: () => (
      <View className="gap-3 px-5">
        <SectionHeader
          eyebrow={t("home.howEyebrow")}
          title={t("home.howTitle")}
        />
        {HOW_IT_WORKS.map((s, i) => (
          <View
            key={s.title}
            className="flex-row items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <View
              className={`h-11 w-11 items-center justify-center rounded-2xl ${i < 2 ? "bg-brand-50" : "bg-mint-50"}`}
            >
              <Icon
                name={s.icon}
                size={20}
                color={i < 2 ? colors.brand[700] : colors.mint[600]}
              />
            </View>
            <View className="flex-1">
              <Text weight="bold" className="text-[15px]">
                {i + 1}. {s.title}
              </Text>
              <Text className="mt-1 text-[13px] leading-6 text-slate-600">
                {s.desc}
              </Text>
            </View>
          </View>
        ))}
      </View>
    ),
    team: () => (
      <View className="gap-4">
        <View className="px-5">
          <SectionHeader
            eyebrow={t("home.teamEyebrow")}
            title={t("home.teamTitle")}
            subtitle={t("home.teamSubtitle")}
          />
        </View>
        <TeamSection />
      </View>
    ),
    coverage: () => (
      <View className="px-5">
        <CoverageSection />
      </View>
    ),
    testimonials: () => (
      <View className="gap-4">
        <View className="px-5">
          <SectionHeader
            eyebrow={t("home.testimonialsEyebrow")}
            title={t("home.testimonialsTitle")}
          />
        </View>
        <Testimonials />
      </View>
    ),
    cta: () => (
      <View className="mx-5 rounded-3xl bg-navy-900 p-6">
        <Text weight="bold" className="text-xl leading-8 text-white">
          {t("home.ctaTitle")}
        </Text>
        <Text className="mt-2 text-[13px] leading-6 text-slate-300">
          {t("home.ctaSubtitle")}
        </Text>
        <View className="mt-5 gap-2.5">
          <Button
            label={t("home.ctaBook")}
            variant="mint"
            icon="calendar-plus"
            size="lg"
            block
            onPress={() => openBooking()}
          />
          {!!CONTACT.phone && (
            <Button
              label={`${t("home.ctaCall")} ${CONTACT.phoneDisplay || CONTACT.phone}`}
              variant="outline"
              icon="phone"
              block
              onPress={() => callNumber()}
            />
          )}
        </View>
      </View>
    ),
    emergency: () => (
      <View className="mx-5 flex-row items-start gap-2 rounded-2xl bg-red-50 p-3.5">
        <Icon
          name="triangle-alert"
          size={16}
          color={colors.red[600]}
          style={{ marginTop: 2 }}
        />
        <Text className="flex-1 text-xs leading-5 text-red-600">
          {t("home.emergencyNote")}
        </Text>
      </View>
    ),
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-10"
      >
        {/* الرأس (ثابت أعلى الصفحة) */}
        <LinearGradient
          colors={[colors.snow, colors.white]}
          style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }}
        >
          <HomeHeader />
          <View className="mt-6">
            <LicenseBadge />
          </View>
          <Text weight="bold" className="mt-4 text-[28px] leading-[44px]">
            {t("home.heroTitle")}
            {"\n"}
            <Text
              weight="bold"
              className="text-[28px] leading-[44px] text-brand-700"
            >
              {t("home.heroHighlight")}
            </Text>
          </Text>
          <Text className="mt-2 text-sm leading-7 text-slate-600">
            {t("home.heroSubtitle")}
          </Text>
          {cover && (
            <Image
              source={{ uri: cover }}
              accessibilityIgnoresInvertColors
              className="mt-5 h-44 w-full rounded-3xl"
              resizeMode="cover"
            />
          )}
        </LinearGradient>

        {/* الأقسام بالترتيب المحدد في لوحة الإدارة */}
        {order.map((key, i) => (
          <View
            key={key}
            className={
              i === 0
                ? ""
                : key === "trust" || key === "stats"
                  ? "mt-5"
                  : "mt-9"
            }
          >
            {sections[key]()}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
