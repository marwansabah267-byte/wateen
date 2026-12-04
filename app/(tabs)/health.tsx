import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function HealthScreen() {
  return (
    <PhasePlaceholder
      icon="folder-heart"
      title="ملفي الصحي"
      phase={5}
      bullets={['بطاقة المريض والعلامات الحيوية وتنبيه الحساسية', 'قائمة التقارير ونتائج المختبر', 'عرض التقرير بالمعدلات المرجعية والمشاركة الآمنة']}
    />
  );
}
