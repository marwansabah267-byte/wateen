// ملف مولَّد تلقائياً بواسطة scripts/gen-catalog.ts — لا تعدّله يدوياً.
export const PRICING = {
  "VAT_RATE": 0.15,
  "LAB_FREE_THRESHOLD": 199,
  "LAB_COLLECTION_FEE": 79,
  "EXPRESS_FEE": 99,
  "EXPRESS_FROM_HOUR": 6,
  "EXPRESS_TO_HOUR": 22,
  "SLOT_FIRST_HOUR": 6,
  "SLOT_LAST_HOUR": 22,
  "BOOKING_DAYS_AHEAD": 14,
  "CANCEL_FREE_HOURS": 3,
  "CANCEL_LATE_FEE": 50
} as const;

export interface CatalogItem { name: string; price: number; kind: 'service' | 'lab'; fasting: number; maxAge?: number }

export const CATALOG: Record<string, CatalogItem> = {
  "doc-gp": {
    "name": "زيارة طبيب عام",
    "price": 399,
    "kind": "service",
    "fasting": 0
  },
  "doc-peds": {
    "name": "زيارة طبيب أطفال",
    "price": 449,
    "kind": "service",
    "fasting": 0,
    "maxAge": 14
  },
  "doc-im": {
    "name": "زيارة استشاري باطنية",
    "price": 549,
    "kind": "service",
    "fasting": 0
  },
  "doc-geri": {
    "name": "طب رعاية كبار السن",
    "price": 599,
    "kind": "service",
    "fasting": 0
  },
  "doc-video": {
    "name": "استشارة طبية عن بُعد (فيديو)",
    "price": 149,
    "kind": "service",
    "fasting": 0
  },
  "nur-wound": {
    "name": "الغيار على الجروح",
    "price": 199,
    "kind": "service",
    "fasting": 0
  },
  "nur-iv": {
    "name": "إعطاء المحاليل الوريدية",
    "price": 249,
    "kind": "service",
    "fasting": 0
  },
  "nur-vitals": {
    "name": "قياس العلامات الحيوية",
    "price": 149,
    "kind": "service",
    "fasting": 0
  },
  "nur-postop": {
    "name": "رعاية ما بعد العمليات",
    "price": 449,
    "kind": "service",
    "fasting": 0
  },
  "nur-inj": {
    "name": "إعطاء الحقن",
    "price": 129,
    "kind": "service",
    "fasting": 0
  },
  "nur-shift": {
    "name": "ممرض/ة مقيم — مناوبة 12 ساعة",
    "price": 899,
    "kind": "service",
    "fasting": 0
  },
  "phy-single": {
    "name": "جلسة علاج طبيعي منزلية",
    "price": 349,
    "kind": "service",
    "fasting": 0
  },
  "phy-sport": {
    "name": "باقة تأهيل الإصابات الرياضية (6 جلسات)",
    "price": 1890,
    "kind": "service",
    "fasting": 0
  },
  "phy-elder": {
    "name": "باقة العلاج الطبيعي لكبار السن (8 جلسات)",
    "price": 2390,
    "kind": "service",
    "fasting": 0
  },
  "phy-postop": {
    "name": "باقة التأهيل بعد العمليات (10 جلسات)",
    "price": 2990,
    "kind": "service",
    "fasting": 0
  },
  "rad-xray": {
    "name": "أشعة سينية متنقلة",
    "price": 499,
    "kind": "service",
    "fasting": 0
  },
  "rad-ecg": {
    "name": "تخطيط القلب المنزلي (ECG)",
    "price": 299,
    "kind": "service",
    "fasting": 0
  },
  "vac-flu": {
    "name": "لقاح الإنفلونزا الموسمية",
    "price": 149,
    "kind": "service",
    "fasting": 0
  },
  "vac-family": {
    "name": "باقة الإنفلونزا العائلية (4 أفراد)",
    "price": 499,
    "kind": "service",
    "fasting": 0
  },
  "vac-kids": {
    "name": "تطعيمات الأطفال الأساسية",
    "price": 199,
    "kind": "service",
    "fasting": 0
  },
  "lab-basic": {
    "name": "باقة الفحص الأساسي",
    "price": 299,
    "kind": "lab",
    "fasting": 10
  },
  "lab-full": {
    "name": "الفحص الشامل المتقدّم",
    "price": 699,
    "kind": "lab",
    "fasting": 12
  },
  "lab-women": {
    "name": "باقة صحة المرأة",
    "price": 549,
    "kind": "lab",
    "fasting": 10
  },
  "lab-men": {
    "name": "باقة صحة الرجل",
    "price": 549,
    "kind": "lab",
    "fasting": 10
  },
  "lab-elder": {
    "name": "باقة كبار السن (+60)",
    "price": 649,
    "kind": "lab",
    "fasting": 10
  },
  "lab-vitd": {
    "name": "فيتامين د (25-OH)",
    "price": 129,
    "kind": "lab",
    "fasting": 0
  },
  "lab-b12": {
    "name": "فيتامين ب12",
    "price": 99,
    "kind": "lab",
    "fasting": 0
  },
  "lab-iron": {
    "name": "مخزون الحديد الكامل",
    "price": 179,
    "kind": "lab",
    "fasting": 8
  },
  "lab-vitpack": {
    "name": "باقة الفيتامينات والمعادن",
    "price": 399,
    "kind": "lab",
    "fasting": 0
  },
  "lab-kidney": {
    "name": "وظائف الكلى",
    "price": 159,
    "kind": "lab",
    "fasting": 0
  },
  "lab-liver": {
    "name": "وظائف الكبد",
    "price": 169,
    "kind": "lab",
    "fasting": 0
  },
  "lab-kl": {
    "name": "باقة الكلى والكبد معاً",
    "price": 289,
    "kind": "lab",
    "fasting": 8
  },
  "lab-pm-genetic": {
    "name": "فحص أمراض الدم الوراثية",
    "price": 249,
    "kind": "lab",
    "fasting": 0
  },
  "lab-pm-inf": {
    "name": "فحص الأمراض المعدية",
    "price": 299,
    "kind": "lab",
    "fasting": 0
  },
  "lab-pm-full": {
    "name": "باقة ما قبل الزواج الشاملة",
    "price": 499,
    "kind": "lab",
    "fasting": 0
  },
  "lab-tsh": {
    "name": "هرمون الغدة الدرقية TSH",
    "price": 79,
    "kind": "lab",
    "fasting": 0
  },
  "lab-thyroid": {
    "name": "وظائف الغدة الدرقية الكاملة",
    "price": 199,
    "kind": "lab",
    "fasting": 0
  },
  "lab-testo": {
    "name": "هرمون الذكورة",
    "price": 149,
    "kind": "lab",
    "fasting": 0
  },
  "lab-female": {
    "name": "هرمونات الخصوبة للمرأة",
    "price": 349,
    "kind": "lab",
    "fasting": 0
  },
  "lab-hba1c": {
    "name": "السكر التراكمي HbA1c",
    "price": 99,
    "kind": "lab",
    "fasting": 0
  },
  "lab-fbs": {
    "name": "السكر الصائم",
    "price": 39,
    "kind": "lab",
    "fasting": 8
  },
  "lab-diabetes": {
    "name": "باقة متابعة السكري",
    "price": 329,
    "kind": "lab",
    "fasting": 10
  },
  "lab-lipid": {
    "name": "الدهون الكاملة",
    "price": 119,
    "kind": "lab",
    "fasting": 12
  },
  "lab-cbc": {
    "name": "صورة الدم الكاملة",
    "price": 59,
    "kind": "lab",
    "fasting": 0
  },
  "lab-crp": {
    "name": "مؤشر الالتهاب CRP",
    "price": 79,
    "kind": "lab",
    "fasting": 0
  },
  "lab-urine": {
    "name": "تحليل البول الكامل",
    "price": 49,
    "kind": "lab",
    "fasting": 0
  }
};

export const CITIES: Record<string, string[]> = {
  "الرياض": [
    "الملقا",
    "النرجس",
    "الياسمين",
    "العليا",
    "الصحافة",
    "حطين",
    "الربوة",
    "الروضة",
    "السويدي",
    "قرطبة",
    "العارض",
    "الملز"
  ],
  "جدة": [
    "الشاطئ",
    "الروضة",
    "الحمراء",
    "الصفا",
    "النعيم",
    "أبحر الشمالية",
    "السلامة",
    "المروة",
    "الزهراء",
    "البساتين"
  ],
  "الدمام": [
    "الشاطئ",
    "الفيصلية",
    "الريان",
    "النزهة",
    "الفيحاء",
    "المزروعية"
  ],
  "الخبر": [
    "الراكة",
    "الحزام الذهبي",
    "العقربية",
    "الثقبة",
    "الخبر الشمالية",
    "اليرموك"
  ],
  "مكة المكرمة": [
    "العزيزية",
    "الشوقية",
    "النسيم",
    "العوالي",
    "الزاهر",
    "الشرائع"
  ],
  "المدينة المنورة": [
    "العزيزية",
    "قباء",
    "العيون",
    "الخالدية",
    "الحرة الشرقية",
    "شوران"
  ]
};
