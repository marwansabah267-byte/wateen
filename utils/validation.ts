import { ITEMS_BY_ID } from '@/data/wateenData';
import { slotState } from './schedule';

export type FieldErrors = Record<string, string>;

/** رقم جوال عراقي: 07XXXXXXXXX (11 رقماً) */
export const PHONE_PATTERN = /^07\d{9}$/;
/** رقم البطاقة الوطنية العراقية (مرن: 8–14 رقماً) */
export const NATIONAL_ID_PATTERN = /^\d{8,14}$/;

export const validatePhone = (p: string) =>
  PHONE_PATTERN.test(p.trim()) ? null : 'رقم الجوال يجب أن يبدأ بـ 07 ويتكوّن من 11 رقماً';

export interface LocationInput {
  city: string;
  district: string;
  street: string;
}

export function validateLocation(v: LocationInput): FieldErrors {
  const e: FieldErrors = {};
  if (!v.city) e.city = 'اختر المدينة';
  if (!v.district) e.district = 'اختر الحي';
  if (v.street.trim().length < 3) e.street = 'أدخل اسم الشارع (3 أحرف على الأقل)';
  return e;
}

export interface ScheduleInput {
  express: boolean;
  date: string;
  hour: number | null;
}

export function validateSchedule(v: ScheduleInput, now = new Date()): FieldErrors {
  const e: FieldErrors = {};
  if (v.express) return e;
  if (!v.date) e.date = 'اختر يوم الزيارة';
  else if (v.hour === null) e.time = 'اختر النافذة الزمنية المناسبة';
  else if (slotState(v.date, v.hour, now) !== 'open') e.time = 'هذا الموعد لم يعد متاحاً، اختر موعداً آخر';
  return e;
}

export interface PatientInput {
  name: string;
  phone: string;
  age: string;
  gender: '' | 'm' | 'f';
  nationalId: string;
  consent: boolean;
}

export function validatePatient(v: PatientInput, itemIds: string[]): FieldErrors {
  const e: FieldErrors = {};
  const name = v.name.trim();
  if (name.split(/\s+/).filter(Boolean).length < 2 || name.length < 5) e.name = 'أدخل الاسم الثنائي على الأقل';

  const phoneErr = validatePhone(v.phone);
  if (phoneErr) e.phone = phoneErr;

  const age = Number(v.age);
  const services = itemIds.map((id) => ITEMS_BY_ID[id]).filter((i) => i && i.kind === 'service');
  const maxAge = Math.min(...services.map((s) => (s.kind === 'service' && s.maxAge !== undefined ? s.maxAge : Infinity)));
  const needsMinMonths = services.some((s) => s.kind === 'service' && s.minAgeMonths);

  if (v.age.trim() === '' || !Number.isInteger(age) || age < 0 || age > 120) {
    e.age = 'أدخل عمراً صحيحاً بين 0 و120';
  } else if (age > maxAge) {
    e.age = `زيارة طبيب الأطفال مخصصة لعمر ${maxAge} سنة فأقل`;
  } else if (needsMinMonths && age === 0) {
    e.age = 'لقاح الإنفلونزا يُعطى من عمر 6 أشهر؛ يرجى التواصل معنا للأطفال الرضّع';
  }

  if (!v.gender) e.gender = 'حدّد الجنس';
  if (v.nationalId && !NATIONAL_ID_PATTERN.test(v.nationalId)) e.nationalId = 'رقم البطاقة الوطنية يتكوّن من 8 إلى 14 رقماً';
  if (!v.consent) e.consent = 'يلزم الموافقة على معالجة البيانات للمتابعة';
  return e;
}

export const hasErrors = (e: FieldErrors) => Object.keys(e).length > 0;
