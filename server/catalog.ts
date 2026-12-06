// ملف مولَّد تلقائياً بواسطة scripts/gen-catalog.ts — لا تعدّله يدوياً.
export const PRICING = {
  "VAT_RATE": 0,
  "LAB_FREE_THRESHOLD": 70000,
  "LAB_COLLECTION_FEE": 28000,
  "EXPRESS_FEE": 35000,
  "EXPRESS_FROM_HOUR": 6,
  "EXPRESS_TO_HOUR": 22,
  "SLOT_FIRST_HOUR": 6,
  "SLOT_LAST_HOUR": 22,
  "BOOKING_DAYS_AHEAD": 14,
  "CANCEL_FREE_HOURS": 3,
  "CANCEL_LATE_FEE": 18000,
  "COUPON_PCT": 0.15,
  "COUPON_PCT_CAP": 53000,
  "COUPON_FLAT": 18000,
  "COUPON_FLAT_MIN": 70000
} as const;

export interface CatalogItem { name: string; price: number; kind: 'service' | 'lab'; fasting: number; maxAge?: number }

export const CATALOG: Record<string, CatalogItem> = {
  "doc-gp": {
    "name": "زيارة طبيب عام",
    "price": 140000,
    "kind": "service",
    "fasting": 0
  },
  "doc-peds": {
    "name": "زيارة طبيب أطفال",
    "price": 157000,
    "kind": "service",
    "fasting": 0,
    "maxAge": 14
  },
  "doc-im": {
    "name": "زيارة استشاري باطنية",
    "price": 192000,
    "kind": "service",
    "fasting": 0
  },
  "doc-geri": {
    "name": "طب رعاية كبار السن",
    "price": 210000,
    "kind": "service",
    "fasting": 0
  },
  "doc-video": {
    "name": "استشارة طبية عن بُعد (فيديو)",
    "price": 52000,
    "kind": "service",
    "fasting": 0
  },
  "nur-wound": {
    "name": "الغيار على الجروح",
    "price": 70000,
    "kind": "service",
    "fasting": 0
  },
  "nur-iv": {
    "name": "إعطاء المحاليل الوريدية",
    "price": 87000,
    "kind": "service",
    "fasting": 0
  },
  "nur-vitals": {
    "name": "قياس العلامات الحيوية",
    "price": 52000,
    "kind": "service",
    "fasting": 0
  },
  "nur-postop": {
    "name": "رعاية ما بعد العمليات",
    "price": 157000,
    "kind": "service",
    "fasting": 0
  },
  "nur-inj": {
    "name": "إعطاء الحقن",
    "price": 45000,
    "kind": "service",
    "fasting": 0
  },
  "nur-shift": {
    "name": "ممرض/ة مقيم — مناوبة 12 ساعة",
    "price": 315000,
    "kind": "service",
    "fasting": 0
  },
  "phy-single": {
    "name": "جلسة علاج طبيعي منزلية",
    "price": 122000,
    "kind": "service",
    "fasting": 0
  },
  "phy-sport": {
    "name": "باقة تأهيل الإصابات الرياضية (6 جلسات)",
    "price": 662000,
    "kind": "service",
    "fasting": 0
  },
  "phy-elder": {
    "name": "باقة العلاج الطبيعي لكبار السن (8 جلسات)",
    "price": 837000,
    "kind": "service",
    "fasting": 0
  },
  "phy-postop": {
    "name": "باقة التأهيل بعد العمليات (10 جلسات)",
    "price": 1047000,
    "kind": "service",
    "fasting": 0
  },
  "rad-xray": {
    "name": "أشعة سينية متنقلة",
    "price": 175000,
    "kind": "service",
    "fasting": 0
  },
  "rad-ecg": {
    "name": "تخطيط القلب المنزلي (ECG)",
    "price": 105000,
    "kind": "service",
    "fasting": 0
  },
  "vac-flu": {
    "name": "لقاح الإنفلونزا الموسمية",
    "price": 52000,
    "kind": "service",
    "fasting": 0
  },
  "vac-family": {
    "name": "باقة الإنفلونزا العائلية (4 أفراد)",
    "price": 175000,
    "kind": "service",
    "fasting": 0
  },
  "vac-kids": {
    "name": "تطعيمات الأطفال الأساسية",
    "price": 70000,
    "kind": "service",
    "fasting": 0
  },
  "lab-basic": {
    "name": "باقة الفحص الأساسي",
    "price": 105000,
    "kind": "lab",
    "fasting": 10
  },
  "lab-full": {
    "name": "الفحص الشامل المتقدّم",
    "price": 245000,
    "kind": "lab",
    "fasting": 12
  },
  "lab-women": {
    "name": "باقة صحة المرأة",
    "price": 192000,
    "kind": "lab",
    "fasting": 10
  },
  "lab-men": {
    "name": "باقة صحة الرجل",
    "price": 192000,
    "kind": "lab",
    "fasting": 10
  },
  "lab-elder": {
    "name": "باقة كبار السن (+60)",
    "price": 227000,
    "kind": "lab",
    "fasting": 10
  },
  "lab-vitd": {
    "name": "فيتامين د (25-OH)",
    "price": 45000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-b12": {
    "name": "فيتامين ب12",
    "price": 35000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-iron": {
    "name": "مخزون الحديد الكامل",
    "price": 63000,
    "kind": "lab",
    "fasting": 8
  },
  "lab-vitpack": {
    "name": "باقة الفيتامينات والمعادن",
    "price": 140000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-kidney": {
    "name": "وظائف الكلى",
    "price": 56000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-liver": {
    "name": "وظائف الكبد",
    "price": 59000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-kl": {
    "name": "باقة الكلى والكبد معاً",
    "price": 101000,
    "kind": "lab",
    "fasting": 8
  },
  "lab-pm-genetic": {
    "name": "فحص أمراض الدم الوراثية",
    "price": 87000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-pm-inf": {
    "name": "فحص الأمراض المعدية",
    "price": 105000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-pm-full": {
    "name": "باقة ما قبل الزواج الشاملة",
    "price": 175000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-tsh": {
    "name": "هرمون الغدة الدرقية TSH",
    "price": 28000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-thyroid": {
    "name": "وظائف الغدة الدرقية الكاملة",
    "price": 70000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-testo": {
    "name": "هرمون الذكورة",
    "price": 52000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-female": {
    "name": "هرمونات الخصوبة للمرأة",
    "price": 122000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-hba1c": {
    "name": "السكر التراكمي HbA1c",
    "price": 35000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-fbs": {
    "name": "السكر الصائم",
    "price": 14000,
    "kind": "lab",
    "fasting": 8
  },
  "lab-diabetes": {
    "name": "باقة متابعة السكري",
    "price": 115000,
    "kind": "lab",
    "fasting": 10
  },
  "lab-lipid": {
    "name": "الدهون الكاملة",
    "price": 42000,
    "kind": "lab",
    "fasting": 12
  },
  "lab-cbc": {
    "name": "صورة الدم الكاملة",
    "price": 21000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-crp": {
    "name": "مؤشر الالتهاب CRP",
    "price": 28000,
    "kind": "lab",
    "fasting": 0
  },
  "lab-urine": {
    "name": "تحليل البول الكامل",
    "price": 17000,
    "kind": "lab",
    "fasting": 0
  }
};

export const CITIES: Record<string, string[]> = {
  "بغداد": [
    "المنصور",
    "الكرادة",
    "اليرموك",
    "زيونة",
    "الجادرية",
    "الأعظمية",
    "الكاظمية",
    "حي الجامعة",
    "السيدية",
    "الدورة",
    "البياع",
    "الغزالية",
    "الحارثية",
    "شارع فلسطين"
  ],
  "البصرة": [
    "العشار",
    "الجزائر",
    "الطويسة",
    "البراضعية",
    "الجمعيات",
    "الجنينة",
    "الأصمعي",
    "حي الحسين",
    "المعقل",
    "التنومة"
  ],
  "أربيل": [
    "عنكاوا",
    "الإسكان",
    "شورش",
    "بختياري",
    "كوران",
    "طيراوة"
  ],
  "النجف": [
    "حي الأمير",
    "حي السعد",
    "حي الجامعة",
    "حي العدالة",
    "الحنانة",
    "حي الأنصار",
    "حي الغدير",
    "الكوفة"
  ],
  "كربلاء": [
    "حي الحسين",
    "حي العباس",
    "حي الموظفين",
    "حي الإسكان",
    "حي البلدية",
    "حي رمضان",
    "حي النقيب"
  ],
  "الموصل": [
    "الزهور",
    "المجموعة الثقافية",
    "الحدباء",
    "حي الجامعة",
    "الدواسة",
    "الفيصلية",
    "النبي يونس",
    "المثنى"
  ]
};

export const WORKING_HOURS = {
  "sun": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "mon": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "tue": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "wed": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "thu": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "fri": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  },
  "sat": {
    "open": "06:00",
    "close": "23:00",
    "closed": false
  }
};
