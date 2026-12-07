import { View } from 'react-native';
import { useArticles } from '@/data/live';
import { ArticleCard } from '@/components/site/ArticleCard';
import { Container, Grid, SectionTitle, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';

export default function Blog() {
  const { wide, medium } = useBreakpoint();
  const articles = useArticles();
  return (
    <Page title="المدونة" description="مقالات صحية عن الرعاية المنزلية وكبار السن والتعافي بعد العمليات والتحاليل في المنزل." bg="bg-snow">
      <View className="py-16">
        <Container className="gap-10">
          <SectionTitle eyebrow="المدونة" title="مقالات صحية من فريق نبض+" subtitle="معلومات مبسّطة تساعدك على رعاية من تحب في البيت. لا تغني عن استشارة الطبيب." />
          <Grid cols={wide ? 3 : medium ? 2 : 1} gap={20}>
            {articles.map((a) => (
              <ArticleCard key={a.slug} a={a} />
            ))}
          </Grid>
        </Container>
      </View>
    </Page>
  );
}
