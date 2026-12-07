// التحقق من مدخلات API. كل خطأ يحمل اسم الحقل ورسالة عربية جاهزة للعرض.
import {
  AVAILABILITY,
  DEGREES,
  GOVERNORATES,
  SERVICES,
  SPECIALTIES,
  isServiceId,
  normalizeIraqiPhone,
  type ServiceId,
} from '../data/nabd';

export class ValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

type Rec = Record<string, unknown>;
const asRec = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : {});
/** نص منظّف: يحذف محارف التحكم ويقصّ الفراغات */
const str = (v: unknown, max: number) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim()
        .slice(0, max)
    : '';

export function requirePhone(v: unknown, field = 'phone'): string {
  const p = normalizeIraqiPhone(str(v, 30));
  if (!p) throw new ValidationError(field, 'أدخل رقم هاتف عراقي صحيح يبدأ بـ 07 (11 رقماً)');
  return p;
}

const requireName = (v: unknown, field: string, label: string) => {
  const n = str(v, 80).replace(/\s+/g, ' ');
  if (n.length < 3 || !/[\p{L}]/u.test(n)) throw new ValidationError(field, `أدخل ${label}`);
  return n;
};

export interface OrderInput {
  service: ServiceId;
  items: string[];
  phone: string;
  patientName: string;
  lat: number | null;
  lng: number | null;
  area: string;
  addressDesc: string;
  notes: string | null;
  preferredGender: 'any' | 'm' | 'f';
}

export function parseOrder(body: unknown): OrderInput {
  const b = asRec(body);
  if (!isServiceId(b.service)) throw new ValidationError('service', 'اختر الخدمة المطلوبة');
  const allowed = new Set(SERVICES[b.service].items);
  const items = Array.isArray(b.items) ? [...new Set(b.items.filter((x): x is string => typeof x === 'string' && allowed.has(x)))] : [];
  const phone = requirePhone(b.phone);
  const patientName = requireName(b.patientName, 'patientName', 'اسم المريض');

  let lat: number | null = null;
  let lng: number | null = null;
  if (b.lat !== undefined && b.lat !== null) {
    lat = Number(b.lat);
    lng = Number(b.lng);
    // حدود تقريبية للعراق
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 28.5 || lat > 37.8 || lng < 38.5 || lng > 49) {
      throw new ValidationError('location', 'الموقع المحدّد خارج العراق، حدّد موقعك من جديد أو اكتب العنوان');
    }
  }
  const area = str(b.area, 80);
  if (area.length < 2) throw new ValidationError('area', 'اكتب المدينة والمنطقة');
  const addressDesc = str(b.addressDesc, 400);
  if (addressDesc.length < 6) throw new ValidationError('addressDesc', 'صف العنوان بدقة (أقرب نقطة دالة، رقم الدار، الطابق)');
  const notes = str(b.notes, 600) || null;
  const g = b.preferredGender;
  const preferredGender = g === 'm' || g === 'f' ? g : 'any';
  return { service: b.service, items, phone, patientName, lat, lng, area, addressDesc, notes, preferredGender };
}

export interface ApplicationInput {
  fullName: string;
  gender: 'm' | 'f';
  birthYear: number;
  phone: string;
  email: string | null;
  governorate: string;
  area: string;
  specialty: string;
  degree: string;
  institution: string;
  graduationYear: number;
  licenseNo: string;
  experienceYears: number;
  workplace: string | null;
  availability: string[];
  hasTransport: boolean;
  cvUrl: string | null;
  about: string | null;
}

const oneOf = <T extends readonly string[]>(list: T, v: unknown, field: string, msg: string): T[number] => {
  if (typeof v !== 'string' || !(list as readonly string[]).includes(v)) throw new ValidationError(field, msg);
  return v as T[number];
};

export function parseApplication(body: unknown, now: Date): ApplicationInput {
  const b = asRec(body);
  const fullName = requireName(b.fullName, 'fullName', 'الاسم الثلاثي');
  if (fullName.split(' ').length < 3) throw new ValidationError('fullName', 'أدخل الاسم الثلاثي');
  if (b.gender !== 'm' && b.gender !== 'f') throw new ValidationError('gender', 'اختر الجنس');
  const year = now.getUTCFullYear();
  const birthYear = Number(b.birthYear);
  if (!Number.isInteger(birthYear) || birthYear < year - 75 || birthYear > year - 18) {
    throw new ValidationError('birthYear', 'أدخل سنة ميلاد صحيحة (العمر 18 سنة فأكثر)');
  }
  const phone = requirePhone(b.phone);
  const emailRaw = str(b.email, 120);
  if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) throw new ValidationError('email', 'البريد الإلكتروني غير صحيح');
  const governorate = oneOf(GOVERNORATES, b.governorate, 'governorate', 'اختر المحافظة');
  const area = str(b.area, 80);
  if (area.length < 2) throw new ValidationError('area', 'اكتب المنطقة أو القضاء');
  const specialty = oneOf(SPECIALTIES, b.specialty, 'specialty', 'اختر التخصص');
  const degree = oneOf(DEGREES, b.degree, 'degree', 'اختر الشهادة');
  const institution = str(b.institution, 120);
  if (institution.length < 3) throw new ValidationError('institution', 'اكتب اسم الكلية أو المعهد');
  const graduationYear = Number(b.graduationYear);
  if (!Number.isInteger(graduationYear) || graduationYear < year - 60 || graduationYear > year) {
    throw new ValidationError('graduationYear', 'أدخل سنة تخرّج صحيحة');
  }
  const licenseNo = str(b.licenseNo, 40);
  if (licenseNo.length < 3) throw new ValidationError('licenseNo', 'أدخل رقم إجازة ممارسة المهنة أو رقم الهوية النقابية');
  const experienceYears = Number(b.experienceYears);
  if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60) {
    throw new ValidationError('experienceYears', 'أدخل عدد سنوات الخبرة');
  }
  const availability = Array.isArray(b.availability)
    ? [...new Set(b.availability.filter((x): x is string => typeof x === 'string' && (AVAILABILITY as readonly string[]).includes(x)))]
    : [];
  if (!availability.length) throw new ValidationError('availability', 'اختر وقتاً واحداً على الأقل يناسبك للعمل');
  const cvRaw = str(b.cvUrl, 400);
  if (cvRaw && !/^https:\/\/\S+$/i.test(cvRaw)) throw new ValidationError('cvUrl', 'رابط السيرة الذاتية يجب أن يبدأ بـ https://');
  if (b.consent !== true) throw new ValidationError('consent', 'يجب الإقرار بصحة المعلومات والموافقة على الشروط');
  return {
    fullName,
    gender: b.gender,
    birthYear,
    phone,
    email: emailRaw || null,
    governorate,
    area,
    specialty,
    degree,
    institution,
    graduationYear,
    licenseNo,
    experienceYears,
    workplace: str(b.workplace, 120) || null,
    availability,
    hasTransport: b.hasTransport === true,
    cvUrl: cvRaw || null,
    about: str(b.about, 800) || null,
  };
}

export function parseMessage(body: unknown) {
  const b = asRec(body);
  const name = requireName(b.name, 'name', 'اسمك');
  const phone = requirePhone(b.phone);
  const message = str(b.message, 1000);
  if (message.length < 5) throw new ValidationError('message', 'اكتب رسالتك');
  return { name, phone, message };
}

/** رقم مرجعي قصير سهل القراءة على الهاتف: NB-7K2Q9D */
export function newReference(prefix = 'NB'): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const buf = new Uint8Array(6);
  crypto.getRandomValues(buf);
  return `${prefix}-${[...buf].map((n) => alphabet[n % alphabet.length]).join('')}`;
}
