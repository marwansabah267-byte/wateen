import { View } from 'react-native';
import { Image } from 'expo-image';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useArticles } from '@/data/live';
import { colors } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { ArticleCard, articleDate } from '@/components/site/ArticleCard';
import { imageSource } from '@/components/site/images';
import { Container, go, Grid, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

/** فقرة؛ «## » عنوان فرعي، «- » نقطة */
function Block({ p }: { p: string }) {
  if (p.startsWith('## '))
    return (
      <Text weight="bold" className="mt-4 text-[21px] leading-9">
        {p.slice(3)}
      </Text>
    );
  if (p.startsWith('- '))
    return (
      <View className="flex-row items-start gap-2.5 pr-1">
        <View className="mt-3 h-2 w-2 rounded-full bg-mint-500" />
        <Text className="flex-1 text-[16px] leading-8 text-slate-700">{p.slice(2)}</Text>
      </View>
    );
  return <Text className="text-[16px] leading-8 text-slate-700">{p}</Text>;
}

export default function ArticlePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { medium } = useBreakpoint();
  const all = useArticles();
  const a = all.find((x) => x.slug === slug);
  if (!a) return <Redirect href="/blog" />;
  const more = all.filter((x) => x.slug !== a.slug).slice(0, 2);

  return (
    <Page title={a.title} description={a.excerpt}>
      <Container className="max-w-[820px] gap-6 py-10">
        <Button label="كل المقالات" variant="ghost" size="sm" icon="arrow-right" onPress={() => go('/blog')} className="self-start px-0" />
        <Text weight="bold" className={`${medium ? 'text-[34px] leading-[54px]' : 'text-[26px] leading-[42px]'}`}>
          {a.title}
        </Text>
        <View className="flex-row items-center gap-4">
          {a.date ? <Text className="text-[13px] text-slate-500">{articleDate(a.date)}</Text> : null}
          <View className="flex-row items-center gap-1">
            <Icon name="clock" size={14} color={colors.slate[500]} />
            <Text className="text-[13px] text-slate-500">{a.readMinutes} دقائق قراءة</Text>
          </View>
        </View>
        <Image source={imageSource(a.image)} style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 24 }} contentFit="cover" />
        <Text weight="medium" className="text-[18px] leading-9 text-navy-800">
          {a.excerpt}
        </Text>
        <View className="gap-3">
          {a.body.map((p, i) => (
            <Block key={i} p={p} />
          ))}
        </View>
        <View className="mt-4 flex-row items-start gap-3 rounded-2xl bg-brand-50 p-4">
          <Icon name="info" size={18} color={colors.brand[700]} />
          <Text className="flex-1 text-[13px] leading-6 text-brand-700">هذا المقال للتوعية العامة ولا يغني عن استشارة الطبيب المختص في حالتك.</Text>
        </View>
        <View className={`${medium ? 'flex-row items-center justify-between' : ''} gap-4 rounded-3xl bg-navy-950 p-6`}>
          <Text weight="bold" className="flex-1 text-lg text-white">
            تحتاج رعاية في البيت؟ نبض+ يصلك.
          </Text>
          <Button label="احجز خدمة الآن" variant="mint" icon="calendar-plus" onPress={() => go('/book')} />
        </View>
        {more.length > 0 && (
          <View className="mt-6 gap-4">
            <Text weight="bold" className="text-xl">
              مقالات أخرى
            </Text>
            <Grid cols={medium ? 2 : 1} gap={16}>
              {more.map((m) => (
                <ArticleCard key={m.slug} a={m} />
              ))}
            </Grid>
          </View>
        )}
      </Container>
    </Page>
  );
}
