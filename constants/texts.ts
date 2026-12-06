/**
 * سجلّ النصوص القابلة للتعديل من لوحة الإدارة (settings/texts). المفتاح ← النص الافتراضي.
 * يُصدَّر أيضاً إلى لوحة الإدارة (npm run export:seed) لتظهر الحقول نفسها هناك.
 */
export interface TextField {
  key: string;
  label: string;
  value: string;
  multiline?: boolean;
}

export const TEXT_GROUPS: { title: string; fields: TextField[] }[] = [
  {
    title: 'الهوية',
    fields: [
      { key: 'appName', label: 'اسم التطبيق', value: 'وتين' },
      { key: 'app.tagline', label: 'الوصف تحت الشعار', value: 'رعاية صحية منزلية' },
      { key: 'home.licenseBadge', label: 'شارة الترخيص', value: 'منشأة صحية مرخّصة من وزارة الصحة · كوادر مصنّفة مهنياً' },
    ],
  },
  {
    title: 'الرئيسية — البانر',
    fields: [
      { key: 'home.heroTitle', label: 'العنوان', value: 'رعاية طبية متكاملة،' },
      { key: 'home.heroHighlight', label: 'العنوان (الجزء الملوّن)', value: 'تصلك إلى بيتك' },
      {
        key: 'home.heroSubtitle',
        label: 'الوصف',
        value: 'أطباء، ممرضون، أخصائيو مختبر وعلاج طبيعي مرخّصون يصلونك خلال ساعات. احجز في أقل من دقيقتين وتتبّع وصول الممارس لحظياً.',
        multiline: true,
      },
    ],
  },
  {
    title: 'الرئيسية — الأقسام',
    fields: [
      { key: 'home.servicesEyebrow', label: 'الخدمات: العنوان الصغير', value: 'الخدمات الطبية' },
      { key: 'home.servicesTitle', label: 'الخدمات: العنوان', value: 'عيادة متكاملة.. في غرفة معيشتك' },
      { key: 'home.servicesAction', label: 'الخدمات: زر الكل', value: 'كل الخدمات' },
      { key: 'home.howEyebrow', label: 'كيف نعمل: العنوان الصغير', value: 'كيف نعمل' },
      { key: 'home.howTitle', label: 'كيف نعمل: العنوان', value: 'أربع خطوات من الحجز حتى التقرير' },
      { key: 'home.teamEyebrow', label: 'الفريق: العنوان الصغير', value: 'فريقنا الطبي' },
      { key: 'home.teamTitle', label: 'الفريق: العنوان', value: 'نخبة من الممارسين بخبرة لا تقل عن 5 سنوات' },
      {
        key: 'home.teamSubtitle',
        label: 'الفريق: الوصف',
        value: 'يمكنك طلب ممارس من نفس الجنس، أو اختيار من سبق أن زارك لاستمرارية الرعاية.',
        multiline: true,
      },
      { key: 'home.testimonialsEyebrow', label: 'الآراء: العنوان الصغير', value: 'تجارب المرضى' },
      { key: 'home.testimonialsTitle', label: 'الآراء: العنوان', value: 'ماذا يقول عملاؤنا' },
    ],
  },
  {
    title: 'الرئيسية — الدعوة والتنبيه',
    fields: [
      { key: 'home.ctaTitle', label: 'الدعوة للحجز: العنوان', value: 'صحة أسرتك تستحق رعاية تأتي إليها' },
      {
        key: 'home.ctaSubtitle',
        label: 'الدعوة للحجز: الوصف',
        value: 'احجز زيارتك الآن، أو تحدّث مع منسق الرعاية لمساعدتك في اختيار الخدمة المناسبة.',
        multiline: true,
      },
      { key: 'home.ctaBook', label: 'زر الحجز', value: 'احجز زيارة منزلية' },
      { key: 'home.ctaCall', label: 'زر الاتصال', value: 'اتصل بنا' },
      {
        key: 'home.emergencyNote',
        label: 'تنبيه الطوارئ',
        value: 'في الحالات الطارئة المهددة للحياة اتصل فوراً بالإسعاف على 122. بيانات الترخيص والأسعار والممارسين في هذا النموذج توضيحية.',
        multiline: true,
      },
    ],
  },
  {
    title: 'التبويبات',
    fields: [
      { key: 'tab.home', label: 'الرئيسية', value: 'الرئيسية' },
      { key: 'tab.services', label: 'الخدمات', value: 'الخدمات' },
      { key: 'tab.tracking', label: 'التتبّع', value: 'التتبّع' },
      { key: 'tab.health', label: 'ملفي الصحي', value: 'ملفي الصحي' },
      { key: 'tab.more', label: 'المزيد', value: 'المزيد' },
    ],
  },
  {
    title: 'صفحة المزيد',
    fields: [
      { key: 'more.title', label: 'العنوان', value: 'المزيد' },
      { key: 'more.bookings', label: 'قسم الحجوزات', value: 'حجوزاتي' },
      { key: 'more.license', label: 'قسم الترخيص', value: 'الترخيص والاعتمادات' },
      { key: 'more.licenseSubtitle', label: 'وصف قسم الترخيص', value: 'شفافية كاملة في التراخيص وحماية البيانات' },
      { key: 'more.faq', label: 'قسم الأسئلة', value: 'الأسئلة الشائعة' },
      { key: 'more.callback', label: 'قسم طلب الاتصال', value: 'اطلب اتصالاً' },
      { key: 'more.legal', label: 'قسم الخصوصية', value: 'الخصوصية والشروط' },
    ],
  },
];

export const TEXT_DEFAULTS: Record<string, string> = Object.fromEntries(TEXT_GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.value])));

/** أقسام الصفحة الرئيسية بالترتيب الافتراضي (يُعاد ترتيبها وإخفاؤها من لوحة الإدارة) */
export const HOME_SECTIONS = [
  { key: 'search', label: 'البحث الذكي' },
  { key: 'stats', label: 'الإحصائيات' },
  { key: 'trust', label: 'شريط الثقة' },
  { key: 'services', label: 'الخدمات الطبية' },
  { key: 'how', label: 'كيف نعمل' },
  { key: 'team', label: 'الفريق الطبي' },
  { key: 'coverage', label: 'التغطية والمدن' },
  { key: 'testimonials', label: 'آراء المرضى' },
  { key: 'cta', label: 'الدعوة للحجز' },
  { key: 'emergency', label: 'تنبيه الطوارئ' },
] as const;
export type HomeSectionKey = (typeof HOME_SECTIONS)[number]['key'];

/** يدمج إعداد الأقسام من Firestore مع القائمة الافتراضية: ترتيب وإظهار، والأقسام الجديدة تُضاف في النهاية */
export function resolveHomeSections(remote: unknown): HomeSectionKey[] {
  const known = new Set<string>(HOME_SECTIONS.map((s) => s.key));
  const rows = Array.isArray(remote) ? (remote as { key?: unknown; visible?: unknown; order?: unknown }[]) : [];
  const valid = rows
    .map((r, i) => ({ key: String(r?.key ?? ''), visible: r?.visible !== false, order: typeof r?.order === 'number' ? r.order : i, i }))
    .filter((r) => known.has(r.key));
  if (!valid.length) return HOME_SECTIONS.map((s) => s.key);
  const seen = new Set(valid.map((r) => r.key));
  const ordered = [...valid].sort((a, b) => a.order - b.order || a.i - b.i);
  return [
    ...ordered.filter((r) => r.visible).map((r) => r.key as HomeSectionKey),
    ...HOME_SECTIONS.filter((s) => !seen.has(s.key)).map((s) => s.key),
  ];
}
