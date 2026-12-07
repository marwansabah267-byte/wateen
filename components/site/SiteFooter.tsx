import { Linking, Pressable, View } from 'react-native';
import { useContact } from '@/data/live';
import { BRAND, displayPhone, EMERGENCY_NUMBER, normalizeIraqiPhone, SERVICE_IDS, SERVICES } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ltr, Text } from '@/components/ui/Text';
import { Container, go, useBreakpoint } from './layout';
import { Logo, NAV } from './SiteHeader';
import { StoreButtons } from './StoreButtons';

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" className="py-1">
      <Text className="text-[14px] leading-6 text-slate-300">{label}</Text>
    </Pressable>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="min-w-[160px] flex-1 gap-1.5">
      <Text weight="bold" className="mb-1 text-[15px] text-white">
        {title}
      </Text>
      {children}
    </View>
  );
}

export const whatsappUrl = (num: string, text?: string) => {
  const n = normalizeIraqiPhone(num) ?? num.replace(/\D/g, '');
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

export function SiteFooter() {
  const c = useContact();
  const { medium } = useBreakpoint();
  const contactRows: { icon: IconName; label: string; url: string }[] = [];
  if (c.phone) contactRows.push({ icon: 'phone', label: ltr(normalizeIraqiPhone(c.phone) ? displayPhone(normalizeIraqiPhone(c.phone)!) : c.phone), url: `tel:${c.phone.replace(/\s/g, '')}` });
  if (c.whatsapp) contactRows.push({ icon: 'message-circle', label: 'واتساب', url: whatsappUrl(c.whatsapp) });
  if (c.email) contactRows.push({ icon: 'mail', label: c.email, url: `mailto:${c.email}` });

  return (
    <View className="bg-navy-950 pb-8 pt-14">
      <Container className="gap-10">
        <View className={`${medium ? 'flex-row' : ''} flex-wrap gap-10`}>
          <View className="max-w-[340px] gap-4" style={{ flexBasis: medium ? 300 : undefined }}>
            <Logo dark />
            <Text className="text-[14px] leading-7 text-slate-400">
              منصة عراقية للرعاية الصحية المنزلية: تمريض، وعلاج طبيعي، وتحاليل في البيت، بكوادر نتحقق من شهاداتها قبل انضمامها.
            </Text>
            <StoreButtons dark compact />
          </View>
          <Column title="خدماتنا">
            {SERVICE_IDS.map((id) => (
              <FooterLink key={id} label={SERVICES[id].title} onPress={() => go(`/services/${id}`)} />
            ))}
            <FooterLink label="اطلب خدمة" onPress={() => go('/book')} />
          </Column>
          <Column title="روابط">
            {NAV.filter((n) => n.path !== '/').map((n) => (
              <FooterLink key={n.path} label={n.label} onPress={() => go(n.path)} />
            ))}
            <FooterLink label="سياسة الخصوصية" onPress={() => go('/privacy')} />
            <FooterLink label="الشروط والأحكام" onPress={() => go('/terms')} />
          </Column>
          <Column title="تواصل معنا">
            {contactRows.map((r) => (
              <Pressable key={r.icon} onPress={() => Linking.openURL(r.url)} accessibilityRole="link" className="flex-row items-center gap-2 py-1">
                <Icon name={r.icon} size={16} color={colors.mint[500]} />
                <Text className="text-[14px] text-slate-300">{r.label}</Text>
              </Pressable>
            ))}
            <View className="flex-row items-center gap-2 py-1">
              <Icon name="clock" size={16} color={colors.mint[500]} />
              <Text className="text-[14px] text-slate-300">{c.hours}</Text>
            </View>
            {c.address ? (
              <View className="flex-row items-center gap-2 py-1">
                <Icon name="map-pin" size={16} color={colors.mint[500]} />
                <Text className="text-[14px] text-slate-300">{c.address}</Text>
              </View>
            ) : null}
          </Column>
        </View>
        <View className="flex-row items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <Icon name="triangle-alert" size={18} color={colors.amber[400]} />
          <Text className="flex-1 text-[13px] leading-6 text-slate-300">
            خدماتنا ليست خدمة طوارئ. في الحالات الطارئة اتصل بالإسعاف على الرقم {ltr(EMERGENCY_NUMBER)} أو توجّه إلى أقرب مستشفى.
          </Text>
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
          <Text className="text-[13px] text-slate-500">
            © {ltr(new Date().getFullYear())} {BRAND.name} — جميع الحقوق محفوظة
          </Text>
          <Text className="text-[12px] text-slate-600">الدفع نقداً عند الزيارة — لا نطلب أي دفع إلكتروني</Text>
        </View>
      </Container>
    </View>
  );
}
