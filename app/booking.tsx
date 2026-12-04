import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function BookingScreen() {
  return (
    <PhasePlaceholder
      icon="calendar-plus"
      title="حجز زيارة منزلية"
      phase={4}
      bullets={['الخدمة ← الموقع ← الموعد ← بيانات المريض ← الدفع والتأكيد', 'ملخص مالي حي وأكواد خصم', 'رقم مرجعي، إضافة للتقويم، والفاتورة الضريبية']}
    />
  );
}
