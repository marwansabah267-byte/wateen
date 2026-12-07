import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { isServiceId, SERVICE_IDS, SERVICES } from '@/data/nabd';
import { colors } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { SITE_IMAGES } from '@/components/site/images';
import { Container, go, Grid, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

export default function ServiceDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { wide, medium } = useBreakpoint();
  if (!isServiceId(id)) return <Redirect href="/services" />;
  const s = SERVICES[id];
  const others = SERVICE_IDS.filter((x) => x !== id);

  return (
    <Page title={s.title} description={s.summary}>
      {/* رأس الصفحة */}
      <View className="overflow-hidden">
        <Image source={SITE_IMAGES[s.image]} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} contentFit="cover" />
        <LinearGradient colors={['rgba(5,6,8,0.85)', 'rgba(10,79,134,0.7)']} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
        <Container className="gap-4 py-16">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Icon name={s.icon as IconName} size={28} color={colors.white} />
          </View>
          <Text weight="bold" className={`${medium ? 'text-[40px] leading-[60px]' : 'text-[30px] leading-[46px]'} text-white`}>
            {s.title}
          </Text>
          <Text className="max-w-[720px] text-[16px] leading-8 text-slate-200">{s.intro}</Text>
          <View className="mt-2 flex-row flex-wrap gap-3">
            <Button label={`احجز ${s.short}`} size="lg" icon="calendar-plus" variant="mint" onPress={() => go(`/book?service=${s.id}`)} />
            <Button label="اسألنا قبل الحجز" size="lg" icon="message-circle" variant="glass" onPress={() => go('/contact')} />
          </View>
        </Container>
      </View>

      {/* قائمة الخدمات */}
      <View className="bg-white py-16">
        <Container className="gap-8">
          <Text weight="bold" className="text-[26px] leading-10">
            {s.itemsTitle}
          </Text>
          <Grid cols={wide ? 3 : medium ? 2 : 1} gap={12}>
            {s.items.map((item) => (
              <View key={item} className="h-full flex-row items-start gap-3 rounded-2xl border border-slate-100 bg-snow p-4">
                <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-full bg-mint-100">
                  <Icon name="check" size={14} color={colors.mint[700]} />
                </View>
                <Text weight="medium" className="flex-1 text-[15px] leading-7">
                  {item}
                </Text>
              </View>
            ))}
          </Grid>
        </Container>
      </View>

      {/* الأقسام: ما تحصل عليه، المزايا، الحالات، لماذا نبض+ */}
      <View className="bg-snow py-16">
        <Container>
          <Grid cols={medium ? 2 : 1} gap={20}>
            {s.sections.map((sec, i) => (
              <View key={sec.title} className={`h-full gap-4 rounded-3xl p-6 ${i % 2 === 0 ? 'bg-white' : 'bg-brand-600'}`}>
                <View className="flex-row items-center gap-3">
                  <View className={`h-11 w-11 items-center justify-center rounded-2xl ${i % 2 === 0 ? 'bg-brand-50' : 'bg-white/15'}`}>
                    <Icon name={sec.icon as IconName} size={22} color={i % 2 === 0 ? colors.brand[600] : colors.white} />
                  </View>
                  <Text weight="bold" className={`flex-1 text-[19px] leading-8 ${i % 2 === 0 ? 'text-navy-900' : 'text-white'}`}>
                    {sec.title}
                  </Text>
                </View>
                <View className="gap-2.5">
                  {sec.points.map((p) => (
                    <View key={p} className="flex-row items-start gap-2.5">
                      <Icon name="circle-check" size={18} color={i % 2 === 0 ? colors.mint[600] : colors.mint[200]} />
                      <Text className={`flex-1 text-[15px] leading-7 ${i % 2 === 0 ? 'text-slate-600' : 'text-brand-50'}`}>{p}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </Grid>
        </Container>
      </View>

      {/* دعوة للحجز */}
      <View className="bg-white py-16">
        <Container className="gap-10">
          <View className={`${medium ? 'flex-row items-center justify-between' : ''} gap-5 rounded-[28px] bg-navy-950 p-8`}>
            <View className="flex-1 gap-2">
              <Text weight="bold" className="text-2xl text-white">
                جاهز لطلب {s.short}؟
              </Text>
              <Text className="text-[15px] leading-7 text-slate-400">أدخل رقمك وعنوانك، ويتصل بك فريقنا لتأكيد الموعد والسعر. الدفع نقداً بعد الخدمة.</Text>
            </View>
            <Button label="احجز الآن" size="lg" icon="calendar-plus" variant="mint" onPress={() => go(`/book?service=${s.id}`)} />
          </View>
          <View className="gap-4">
            <Text weight="bold" className="text-xl">
              خدمات أخرى
            </Text>
            <View className={`${medium ? 'flex-row' : ''} gap-3`}>
              {others.map((o) => (
                <Button key={o} label={SERVICES[o].title} icon={SERVICES[o].icon as IconName} variant="outline" onPress={() => go(`/services/${o}`)} className="flex-1" />
              ))}
            </View>
          </View>
        </Container>
      </View>
    </Page>
  );
}
