import type { ReactNode } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import Constants from "expo-constants";
import { SafeAreaView } from "react-native-safe-area-context";
import { BookingHistory } from "@/components/more/BookingHistory";
import { CallbackForm } from "@/components/more/CallbackForm";
import { LicenseCard } from "@/components/more/LicenseCard";
import { Accordion } from "@/components/ui/Accordion";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Text, ltr } from "@/components/ui/Text";
import { colors } from "@/constants/theme";
import {
  CONTACT,
  DEMO_DISCLAIMER,
  FAQ,
  PRIVACY_POLICY,
  TERMS,
  TRUST_CARDS,
} from "@/data/wateenData";
import { callNumber } from "@/utils/navigation";
import { useCatalog, useCatalogVersion, useT } from "@/data/remote";

function Block({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-3">
      <View>
        <Text weight="bold" className="text-lg" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 text-xs text-slate-500">{subtitle}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function ContactTile({
  icon,
  label,
  value,
  onPress,
  tone = "light",
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
  tone?: "light" | "red";
}) {
  const red = tone === "red";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}`}
      className={`flex-1 items-center gap-1.5 rounded-2xl py-3.5 ${red ? "bg-red-50" : "bg-white"}`}
    >
      <Icon
        name={icon}
        size={20}
        color={red ? colors.red[600] : colors.mint[600]}
      />
      <Text
        className={`text-[11px] ${red ? "text-red-600" : "text-slate-500"}`}
      >
        {label}
      </Text>
      <Text
        weight="bold"
        className={`text-[13px] ${red ? "text-red-600" : "text-navy-900"}`}
      >
        {value}
      </Text>
    </Pressable>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <View className="gap-2">
      {items.map((t) => (
        <View key={t} className="flex-row gap-2">
          <View className="mt-2.5 h-1.5 w-1.5 rounded-full bg-mint-500" />
          <Text className="flex-1 text-[13px] leading-6 text-slate-600">
            {t}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function MoreScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const t = useT();
  const appName = useCatalog((s) => s.appName);
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <SafeAreaView className="flex-1 bg-snow" edges={["top"]}>
      <ScrollView
        contentContainerClassName="gap-8 px-4 pb-12 pt-3"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-4">
          <Text weight="bold" className="text-2xl" accessibilityRole="header">
            {t("more.title")}
          </Text>
          <View className="flex-row gap-2">
            {!!CONTACT.phone && (
              <ContactTile
                icon="headset"
                label="خدمة العملاء"
                value={ltr(CONTACT.phoneDisplay || CONTACT.phone)}
                onPress={() => callNumber()}
              />
            )}
            <ContactTile
              icon="mail"
              label="البريد"
              value="راسلنا"
              onPress={() =>
                Linking.openURL(`mailto:${CONTACT.email}`).catch(
                  () => undefined,
                )
              }
            />
            <ContactTile
              icon="bell-ring"
              label="الطوارئ"
              value={ltr(CONTACT.emergency)}
              tone="red"
              onPress={() => callNumber(CONTACT.emergency)}
            />
          </View>
        </View>

        <Block title={t("more.bookings")} subtitle="محفوظة على هذا الجهاز فقط">
          <BookingHistory />
        </Block>

        <Block title={t("more.license")} subtitle={t("more.licenseSubtitle")}>
          <LicenseCard />
          <View className="gap-2">
            {TRUST_CARDS.map((c) => (
              <Accordion key={c.title} title={c.title} icon={c.icon}>
                <Text className="text-[13px] leading-6 text-slate-600">
                  {c.body}
                </Text>
              </Accordion>
            ))}
          </View>
        </Block>

        <Block title={t("more.faq")}>
          <View className="gap-2">
            {FAQ.map((f, i) => (
              <Accordion key={f.q} title={f.q} defaultOpen={i === 0}>
                <Text className="text-[13px] leading-7 text-slate-600">
                  {f.a}
                </Text>
              </Accordion>
            ))}
          </View>
        </Block>

        <Block
          title={t("more.callback")}
          subtitle={`فريق الرعاية متاح ${CONTACT.hours}`}
        >
          <CallbackForm />
        </Block>

        <Block title={t("more.legal")}>
          <View className="gap-2">
            <Accordion
              title="سياسة الخصوصية وحماية البيانات"
              icon="lock-keyhole"
            >
              <Bullets items={PRIVACY_POLICY} />
              <Text className="mt-3 text-xs text-slate-500">
                لطلبات الوصول أو الحذف: {ltr(CONTACT.privacyEmail)}
              </Text>
            </Accordion>
            <Accordion title="الشروط والأحكام وسياسة الإلغاء" icon="file-text">
              <Bullets items={TERMS} />
            </Accordion>
          </View>
        </Block>

        <View className="items-center gap-2">
          <Text weight="bold" className="text-base text-navy-900">
            {appName}
          </Text>
          <Text className="text-center text-xs text-slate-500">
            {CONTACT.address}
          </Text>
          <Text className="text-center text-[11px] leading-5 text-slate-400">
            {DEMO_DISCLAIMER}
          </Text>
          <Text className="text-[11px] text-slate-400">
            الإصدار {ltr(version)}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
