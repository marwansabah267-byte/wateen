import { useLocalSearchParams } from 'expo-router';
import { PhasePlaceholder } from '@/components/PhasePlaceholder';

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PhasePlaceholder icon="file-text" title={`التقرير ${id ?? ''}`} phase={5} bullets={['جدول القيم والمعدلات المرجعية']} />;
}
