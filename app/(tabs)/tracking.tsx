import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function TrackingScreen() {
  return (
    <PhasePlaceholder
      icon="navigation"
      title="تتبّع الزيارة"
      phase={5}
      bullets={['خريطة تفاعلية لمسار الممارس مع عدّاد الوقت والمسافة', 'شريط المراحل الست من التأكيد حتى التقرير', 'بطاقة الممارس مع اتصال مُقنّع ومحادثة فورية']}
    />
  );
}
