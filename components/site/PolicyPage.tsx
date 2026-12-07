import { View } from 'react-native';
import type { PolicySection } from '@/data/nabd';
import { Text } from '@/components/ui/Text';
import { articleDate } from './ArticleCard';
import { Container } from './layout';
import { Page } from './Page';

export function PolicyPage({ title, intro, sections, updated }: { title: string; intro: string; sections: PolicySection[]; updated: string }) {
  return (
    <Page title={title} description={intro} bg="bg-snow">
      <Container className="max-w-[860px] gap-6 py-12">
        <View className="gap-2">
          <Text weight="bold" className="text-[32px] leading-[50px]">
            {title}
          </Text>
          <Text className="text-[13px] text-slate-500">آخر تحديث: {articleDate(updated)}</Text>
          <Text className="text-[15px] leading-8 text-slate-600">{intro}</Text>
        </View>
        {sections.map((s, i) => (
          <View key={s.title} className="gap-3 rounded-3xl border border-slate-100 bg-white p-6">
            <Text weight="bold" className="text-[19px] leading-8">
              {i + 1}. {s.title}
            </Text>
            {s.body.map((p) => (
              <View key={p} className="flex-row items-start gap-2.5">
                {s.body.length > 1 && <View className="mt-3 h-1.5 w-1.5 rounded-full bg-brand-500" />}
                <Text className="flex-1 text-[15px] leading-8 text-slate-600">{p}</Text>
              </View>
            ))}
          </View>
        ))}
      </Container>
    </Page>
  );
}
