import { PRIVACY_POLICY, PRIVACY_UPDATED } from '@/data/nabd';
import { PolicyPage } from '@/components/site/PolicyPage';

export default function Privacy() {
  return (
    <PolicyPage
      title="سياسة الخصوصية"
      intro="خصوصيتك وبياناتك الصحية أمانة لدينا. توضّح هذه السياسة ما نجمعه عند استخدامك موقع وتطبيق نبض+، ولماذا، وكيف نحميه، وما حقوقك."
      sections={PRIVACY_POLICY}
      updated={PRIVACY_UPDATED}
    />
  );
}
