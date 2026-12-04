import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function MoreScreen() {
  return (
    <PhasePlaceholder
      icon="menu"
      title="المزيد"
      phase={5}
      bullets={['سجل الحجوزات المحفوظة محلياً', 'الاعتمادات والأمان والتحقق من الترخيص', 'الأسئلة الشائعة، طلب اتصال، الخصوصية والشروط']}
    />
  );
}
