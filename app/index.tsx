import { Linking, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useArticles, useContact, useFaq } from '@/data/live';
import { CTA, HERO, SERVICE_IDS, SERVICES, VALUES, WHY } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { Accordion } from '@/components/ui/Accordion';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { ArticleCard } from '@/components/site/ArticleCard';
import { SITE_IMAGES } from '@/components/site/images';
import { Container, go, Grid, SectionTitle, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';
import { whatsappUrl } from '@/components/site/SiteFooter';
import { StoreButtons } from '@/components/site/StoreButtons';
import { ServiceCard } from '@/components/site/ServiceCard';

function HeroText({ medium }: { medium: boolean }) {
  return (
    <Animated.View entering={FadeInDown.duration(500)} className="max-w-[620px] gap-5">
      <View className="flex-row items-center gap-2 self-start rounded-full bg-white/15 px-3 py-1.5">
        <Icon name="heart-pulse" size={14} color={colors.mint[200]} />
        <Text weight="semibold" className="text-[13px] text-mint-100">
          رعاية صحية منزلية في العراق
        </Text>
      </View>
      <Text weight="bold" className={`${medium ? 'text-[46px] leading-[68px]' : 'text-[34px] leading-[52px]'} text-white`}>
        {HERO.title}
        {'\n'}
        <Text weight="bold" className="text-mint-200">
          {HERO.highlight}
        </Text>
      </Text>
      <Text className="text-[17px] leading-8 text-slate-200">{HERO.subtitle}</Text>
      <View className={`${medium ? 'flex-row' : ''} mt-2 gap-3`}>
        <Button label="احجز خدمة الآن" size="lg" icon="calendar-plus" onPress={() => go('/book')} variant="mint" />
        <Button label="انضم إلى فريق نبض الطبي" size="lg" icon="stethoscope" onPress={() => go('/join')} variant="glass" />
      </View>
      <View className="mt-3 flex-row flex-wrap gap-x-6 gap-y-2">
        {['كوادر مُتحقَّق منها', 'الدفع نقداً بعد الخدمة', 'تأكيد عبر واتساب'].map((t) => (
          <View key={t} className="flex-row items-center gap-1.5">
            <Icon name="circle-check" size={16} color={colors.mint[200]} />
            <Text className="text-[14px] text-slate-200">{t}</Text>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

function Hero() {
  const { wide, medium } = useBreakpoint();
  if (wide) {
    // شاشة واسعة: نص على جهة وصورة في إطار على الجهة الأخرى (الصورة عمودية)
    return (
      <View className="overflow-hidden">
        <LinearGradient colors={['#050608', '#0A4F86', '#1167A8']} locations={[0, 0.6, 1]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
        <View className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-mint-500/20" />
        <Container className="flex-row items-center gap-14 py-16">
          <View className="flex-1">
            <HeroText medium />
          </View>
          <View className="items-center" style={{ width: 400 }}>
            <View className="overflow-hidden rounded-[36px] border-4 border-white/15" style={{ width: 380, height: 500 }}>
              <Image source={SITE_IMAGES.hero} style={{ width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" accessibilityLabel="طبيبة من فريق الرعاية المنزلية" />
            </View>
            <View className="absolute -bottom-3 right-0 flex-row items-center gap-3 rounded-2xl bg-white px-4 py-3" style={{ shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20 }}>
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-mint-100">
                <Icon name="house" size={20} color={colors.mint[700]} />
              </View>
              <View>
                <Text weight="bold" className="text-[14px]">
                  الرعاية في بيتك
                </Text>
                <Text className="text-[12px] text-slate-500">دون تنقّل ولا انتظار</Text>
              </View>
            </View>
          </View>
        </Container>
      </View>
    );
  }
  return (
    <View style={{ minHeight: 560 }} className="justify-center overflow-hidden">
      <Image source={SITE_IMAGES.hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" accessibilityLabel="طبيبة من فريق الرعاية المنزلية" />
      <LinearGradient colors={['rgba(5,6,8,0.55)', 'rgba(10,79,134,0.82)', 'rgba(5,6,8,0.92)']} locations={[0, 0.45, 1]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
      <Container className="py-16">
        <HeroText medium={medium} />
      </Container>
    </View>
  );
}

function Services() {
  const { wide, medium } = useBreakpoint();
  return (
    <View className="bg-snow py-20">
      <Container className="gap-10">
        <SectionTitle eyebrow="خدماتنا" title="ثلاث خدمات أساسية، في بيتك" subtitle="اختر الخدمة التي تحتاجها، واطّلع على تفاصيلها قبل الحجز." />
        <Grid cols={wide ? 3 : medium ? 2 : 1} gap={20}>
          {SERVICE_IDS.map((id) => (
            <ServiceCard key={id} s={SERVICES[id]} />
          ))}
        </Grid>
      </Container>
    </View>
  );
}

function Values() {
  const { wide, medium } = useBreakpoint();
  return (
    <View className="bg-white py-20">
      <Container className="gap-10">
        <SectionTitle eyebrow="قيمنا الأساسية" title="ما نلتزم به في كل زيارة" />
        <Grid cols={wide ? 3 : medium ? 2 : 1} gap={16}>
          {VALUES.map((v) => (
            <View key={v.title} className="h-full gap-3 rounded-3xl border border-slate-100 bg-white p-6">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-brand-50">
                <Icon name={v.icon as IconName} size={24} color={colors.brand[600]} />
              </View>
              <Text weight="bold" className="text-lg">
                {v.title}
              </Text>
              <Text className="text-[14px] leading-7 text-slate-500">{v.body}</Text>
            </View>
          ))}
        </Grid>
      </Container>
    </View>
  );
}

function Why() {
  const { wide } = useBreakpoint();
  return (
    <View className="bg-snow py-20">
      <Container className={`${wide ? 'flex-row items-center' : ''} gap-12`}>
        <View className="flex-1 gap-6">
          <SectionTitle eyebrow="لماذا نبض+" title="رعاية تُشعرك بالاطمئنان" subtitle="بنينا نبض+ لتكون الرعاية المنزلية سهلة الطلب وواضحة التفاصيل." center={false} />
          <View className="gap-4">
            {WHY.map((w, i) => (
              <View key={w.title} className="flex-row gap-4">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-mint-500">
                  <Text weight="bold" className="text-white">
                    {i + 1}
                  </Text>
                </View>
                <View className="flex-1 gap-1">
                  <Text weight="bold" className="text-[16px]">
                    {w.title}
                  </Text>
                  <Text className="text-[14px] leading-7 text-slate-500">{w.body}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
        <View className="flex-1">
          <Image source={SITE_IMAGES.elderly} style={{ width: '100%', aspectRatio: wide ? 4 / 5 : 4 / 3, borderRadius: 28 }} contentFit="cover" accessibilityLabel="زوجان من كبار السن في بيتهما" />
        </View>
      </Container>
    </View>
  );
}

function Faq() {
  const faq = useFaq();
  return (
    <View className="bg-white py-20">
      <Container className="max-w-[860px] gap-8">
        <SectionTitle eyebrow="الأسئلة الشائعة" title="أسئلة يطرحها أهالي المرضى" />
        <View className="gap-3">
          {faq.map((f, i) => (
            <Accordion key={f.q} title={f.q} defaultOpen={i === 0}>
              <Text className="text-[14px] leading-7 text-slate-600">{f.a}</Text>
            </Accordion>
          ))}
        </View>
      </Container>
    </View>
  );
}

function Banner() {
  const { medium } = useBreakpoint();
  const c = useContact();
  return (
    <View className="bg-white pb-20">
      <Container>
        <View className="overflow-hidden rounded-[32px]">
          <Image source={SITE_IMAGES.family} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} contentFit="cover" />
          <LinearGradient colors={['rgba(10,79,134,0.95)', 'rgba(17,103,168,0.8)', 'rgba(31,164,99,0.55)']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
          <View className={`${medium ? 'flex-row items-center justify-between p-12' : 'p-7'} gap-6`}>
            <View className="max-w-[560px] flex-1 gap-3">
              <Text weight="bold" className="text-[34px] leading-[48px] text-white">
                {CTA.title}
              </Text>
              <Text weight="semibold" className="text-[20px] leading-8 text-mint-100">
                {CTA.subtitle}
              </Text>
              <Text className="text-[15px] leading-7 text-slate-100">{CTA.body}</Text>
            </View>
            <View className="gap-3">
              <Button label="احجز خدمة الآن" size="lg" icon="calendar-plus" onPress={() => go('/book')} variant="light" />
              {c.whatsapp ? (
                <Button label="راسلنا على واتساب" size="lg" icon="message-circle" onPress={() => Linking.openURL(whatsappUrl(c.whatsapp, 'مرحباً نبض+، لدي استفسار'))} variant="mint" />
              ) : (
                <Button label="تواصل معنا" size="lg" icon="message-circle" onPress={() => go('/contact')} variant="mint" />
              )}
            </View>
          </View>
        </View>
      </Container>
    </View>
  );
}

function Blog() {
  const { wide, medium } = useBreakpoint();
  const articles = useArticles().slice(0, 3);
  return (
    <View className="bg-snow py-20">
      <Container className="gap-10">
        <SectionTitle eyebrow="المدونة" title="مقالات تهمّك وتهمّ عائلتك" />
        <Grid cols={wide ? 3 : medium ? 2 : 1} gap={20}>
          {articles.map((a) => (
            <ArticleCard key={a.slug} a={a} />
          ))}
        </Grid>
        <View className="items-center">
          <Button label="كل المقالات" variant="outline" trailingIcon="arrow-left" onPress={() => go('/blog')} />
        </View>
      </Container>
    </View>
  );
}

function AppPromo() {
  const { medium } = useBreakpoint();
  return (
    <View className="bg-navy-950 py-14">
      <Container className={`${medium ? 'flex-row items-center justify-between' : ''} gap-6`}>
        <View className="flex-1 gap-2">
          <Text weight="bold" className="text-2xl text-white">
            حمّل تطبيق نبض+
          </Text>
          <Text className="text-[15px] leading-7 text-slate-400">اطلب الخدمة وتابع طلباتك من جوالك بسهولة.</Text>
        </View>
        <StoreButtons dark />
      </Container>
    </View>
  );
}

export default function Home() {
  return (
    <Page description="نبض+ منصة عراقية للرعاية الصحية المنزلية: تمريض منزلي، علاج طبيعي، وتحاليل مخبرية في البيت. اطلب الخدمة خلال دقيقة والدفع نقداً بعد الزيارة.">
      <Hero />
      <Services />
      <Values />
      <Why />
      <Faq />
      <Banner />
      <Blog />
      <AppPromo />
    </Page>
  );
}
