import { ARTICLES, CONTACT_DEFAULTS, FAQ, type Article, type ContactSettings, type FaqItem } from './nabd';

/** ملف نقي يُختبر في Node: يقبل من Firestore الحقول المعروفة بأنواعها فقط ويعود للقيم المضمَّنة عند الخلل */
export interface LiveContent {
  contact: ContactSettings;
  faq: FaqItem[];
  articles: Article[];
}

const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const text = (v: unknown, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const https = (v: unknown) => {
  const s = text(v, 500);
  return /^https:\/\/[^\s]+$/i.test(s) ? s : '';
};

export function sanitizeLive(input: unknown): LiveContent {
  const r = rec(input);
  const c = rec(r.contact);
  const contact: ContactSettings = {
    phone: text(c.phone, 30),
    whatsapp: text(c.whatsapp, 30),
    email: text(c.email, 120),
    hours: text(c.hours, 120) || CONTACT_DEFAULTS.hours,
    areas: Array.isArray(c.areas) ? c.areas.map((a) => text(a, 60)).filter(Boolean).slice(0, 40) : [],
    address: text(c.address, 200),
    androidUrl: https(c.androidUrl),
    iosUrl: https(c.iosUrl),
    instagram: https(c.instagram),
    facebook: https(c.facebook),
  };

  const faqRaw = Array.isArray(r.faq) ? r.faq : null;
  const faq = faqRaw
    ? faqRaw.map(rec).map((f) => ({ q: text(f.q, 300), a: text(f.a, 3000) })).filter((f) => f.q && f.a).slice(0, 40)
    : [];

  const artRaw = Array.isArray(r.articles) ? r.articles : null;
  const articles = artRaw
    ? artRaw
        .map(rec)
        .map((a): Article | null => {
          const slug = text(a.slug, 80);
          const title = text(a.title, 200);
          const body = Array.isArray(a.body) ? a.body.map((p) => text(p)).filter(Boolean) : typeof a.body === 'string' ? a.body.split(/\n+/).map((p) => p.trim()).filter(Boolean) : [];
          if (!/^[a-z0-9-]+$/.test(slug) || !title || body.length === 0 || a.hidden === true) return null;
          const image = text(a.image, 500);
          return {
            slug,
            title,
            excerpt: text(a.excerpt, 400),
            image: /^https:\/\//i.test(image) ? image : ['elderly', 'care', 'family', 'nursing', 'physio', 'lab', 'hero', 'join'].includes(image) ? image : 'care',
            date: /^\d{4}-\d{2}-\d{2}$/.test(text(a.date, 10)) ? text(a.date, 10) : '',
            readMinutes: Math.max(1, Math.min(60, Math.round(Number(a.readMinutes) || Math.ceil(body.join(' ').split(/\s+/).length / 180)))),
            body,
          };
        })
        .filter((a): a is Article => a !== null)
        .sort((x, y) => y.date.localeCompare(x.date))
    : [];

  return {
    contact,
    faq: faq.length ? faq : FAQ,
    articles: articles.length ? articles : ARTICLES,
  };
}
