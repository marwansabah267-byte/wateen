import { PRIVACY_UPDATED, TERMS } from '@/data/nabd';
import { PolicyPage } from '@/components/site/PolicyPage';

export default function Terms() {
  return (
    <PolicyPage
      title="الشروط والأحكام"
      intro="باستخدامك موقع أو تطبيق نبض+ وطلبك لأي خدمة، فإنك توافق على الشروط التالية. نرجو قراءتها بعناية."
      sections={TERMS}
      updated={PRIVACY_UPDATED}
    />
  );
}
