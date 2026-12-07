import { View } from 'react-native';
import { SERVICE_IDS, SERVICES } from '@/data/nabd';
import { Container, Grid, SectionTitle, useBreakpoint } from '@/components/site/layout';
import { Page } from '@/components/site/Page';
import { ServiceCard } from '@/components/site/ServiceCard';

export default function ServicesPage() {
  const { wide, medium } = useBreakpoint();
  return (
    <Page title="خدماتنا" description="التمريض المنزلي والعلاج الطبيعي والتحاليل المخبرية في المنزل مع نبض+ في العراق." bg="bg-snow">
      <View className="py-16">
        <Container className="gap-10">
          <SectionTitle eyebrow="خدماتنا" title="الرعاية الصحية التي تحتاجها، في بيتك" subtitle="اختر الخدمة لتعرف تفاصيلها، أو احجزها مباشرة وسيتواصل معك فريقنا لتأكيد الموعد." />
          <Grid cols={wide ? 3 : medium ? 2 : 1} gap={20}>
            {SERVICE_IDS.map((id) => (
              <ServiceCard key={id} s={SERVICES[id]} />
            ))}
          </Grid>
        </Container>
      </View>
    </Page>
  );
}
