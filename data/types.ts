import type { IconName } from '@/components/ui/Icon';

export type CategoryId = 'doctor' | 'lab' | 'nursing' | 'physio' | 'radiology';

export type LabGroupId =
  | 'all'
  | 'packages'
  | 'vitamins'
  | 'organs'
  | 'premarital'
  | 'hormones'
  | 'diabetes'
  | 'routine';

export interface Category {
  id: CategoryId;
  label: string;
  icon: IconName;
  image: string;
  title: string;
  summary: string;
  meta: { icon: IconName; text: string }[];
  /** نص "يبدأ من" المعروض في شبكة الخدمات */
  teaser: string;
}

/** خدمة تُقدَّم بزيارة (طبيب، تمريض، علاج طبيعي، أشعة وتطعيمات) */
export interface Service {
  id: string;
  cat: Exclude<CategoryId, 'lab'>;
  icon: IconName;
  name: string;
  price: number;
  oldPrice?: number;
  duration: string;
  badge?: string;
  desc: string;
  includes: string[];
  /** شروط خاصة بالعمر أو الوصفة (تُستخدم في التحقق) */
  maxAge?: number;
  minAgeMonths?: number;
  requiresPrescription?: boolean;
}

/** تحليل أو باقة مختبر */
export interface LabTest {
  id: string;
  group: Exclude<LabGroupId, 'all'>;
  name: string;
  en: string;
  price: number;
  oldPrice?: number;
  /** ساعات الصيام المطلوبة (0 = بدون صيام) */
  fasting: number;
  fastingNote?: string;
  /** زمن ظهور النتيجة للعرض */
  tat: string;
  /** أقصى ساعات لظهور النتيجة (للترتيب حسب الأسرع) */
  tatH: number;
  /** مؤشر الطلب (للترتيب حسب الأكثر طلباً) */
  pop: number;
  badge?: string;
  tests: string[];
}

/** عنصر موحّد قابل للحجز (خدمة أو تحليل) */
export type BookableItem =
  | (Service & { kind: 'service' })
  | (LabTest & { kind: 'lab'; cat: 'lab'; icon: IconName; duration: string; desc: string });

export interface City {
  name: string;
  eta: string;
  districts: string[];
}

export interface Practitioner {
  id: string;
  name: string;
  role: string;
  category: CategoryId;
  license: string;
  exp: string;
  rating: number;
  visits: number;
  langs: string;
  gender: 'm' | 'f';
  image: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  place: string;
  service: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export type ResultFlag = 'low' | 'high' | 'normal' | 'info';

export interface ReportRow {
  name: string;
  value: string;
  unit: string;
  range: string;
  flag: Exclude<ResultFlag, 'info'>;
}

export interface MedicalReport {
  id: string;
  title: string;
  type: 'lab' | 'visit';
  date: string;
  by: string;
  status: ResultFlag;
  rows: ReportRow[];
  note: string;
}

export interface PatientProfile {
  name: string;
  initials: string;
  gender: 'm' | 'f';
  age: number;
  bloodType: string;
  vitals: { label: string; value: string; icon: IconName }[];
  allergies: string[];
}

export interface TrackStage {
  title: string;
  desc: string;
  icon: IconName;
}

export interface Coupon {
  code: string;
  label: string;
  hint: string;
}

export type PaymentMethod = 'mada' | 'apple' | 'card' | 'cash';
