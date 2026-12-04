import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function ServicesScreen() {
  return (
    <PhasePlaceholder
      icon="stethoscope"
      title="الخدمات والمختبر"
      phase={2}
      bullets={['تبويبات التخصصات الخمسة وتفاصيل كل خدمة', 'كتالوج المختبر بالفلترة والترتيب (المرحلة 3)', 'حاسبة الطلب العائمة: السحب المجاني من 199 ر.س، الضريبة 15%، تنبيه الصيام (المرحلة 3)']}
    />
  );
}
