export class Timestamp { constructor(d){this.d=d} toDate(){return this.d} }
const store = window.__store = {
  admins: { admin1: { role: "admin" } },
  settings: { app: { currency: "IQD", currencySymbol: "د.ع", currencyName: "الدينار العراقي", contact: { phone: "", emergency: "122" },
      pricing: { EXPRESS_FEE: 35000 }, license: { activity: "رعاية صحية منزلية" },
      workingHours: { fri: { open: "", close: "", closed: true } } }, texts: { appName: "وتين", customOld: "x" }, site: {} },
  services: { s1: { cat: "doctor", name: "زيارة طبيب عام", price: 140000, includes: ["فحص"], order: 1, active: true, updatedAt: new Timestamp(new Date()) } },
  labTests: { l1: { group: "routine", name: "صورة الدم", en: "CBC", price: 21000, tests: ["كريات"], fasting: 0, order: 1, active: true } },
  categories: { doctor: { label: "زيارة طبيب", teaser: "يبدأ من 140,000 د.ع", order: 0, active: true }, lab: { label: "المختبر", order: 1, active: true } },
  cities: { c1: { name: "بغداد", eta: "40–60 دقيقة", districts: ["المنصور"], order: 1, active: true }, c2: { name: "كركوك", districts: [], order: 2, active: false } },
  faq: { f1: { q: "سؤال؟", a: "جواب", order: 1, active: true } },
  content: { TEAM: { value: [{ id: "pr-marwan", name: "د. مروان", role: "طبيب", category: "doctor", license: "", exp: "", rating: 5, visits: 0, langs: "العربية", gender: "m", image: "" }] }, TERMS: { value: ["شرط"] }, TESTIMONIALS: { value: [{ quote: "ممتاز", name: "أ", place: "بغداد", service: "مختبر" }] } },
};
const listeners = [];
let n = 0;
const fire = () => listeners.forEach((l) => l());
export const getFirestore = () => ({});
export const collection = (db, c) => ({ kind: "col", c });
export const doc = (a, c, id) => a.kind === "col" ? { c: a.c, id: "auto" + (++n) } : { c, id };
const snapDoc = (r) => ({ id: r.id, exists: () => !!store[r.c]?.[r.id], data: () => store[r.c]?.[r.id] && structuredClone2(store[r.c][r.id]) });
const structuredClone2 = (o) => { const x = {}; for (const k in o) x[k] = o[k] instanceof Timestamp ? o[k] : (o[k] && typeof o[k] === "object" ? JSON.parse(JSON.stringify(o[k])) : o[k]); return x; };
export const getDoc = async (r) => snapDoc(r);
export const onSnapshot = (r, f) => {
  const l = () => r.kind === "col"
    ? f({ docs: Object.keys(store[r.c] || {}).map((id) => snapDoc({ c: r.c, id })) })
    : f(snapDoc(r));
  listeners.push(l); setTimeout(l, 0); return () => listeners.splice(listeners.indexOf(l), 1);
};
const clean = (d) => { const o = {}; for (const k in d) o[k] = d[k] === "__TS__" ? new Timestamp(new Date()) : d[k]; return o; };
const dropDel = (o) => { for (const k in o) if (o[k] === "__DEL__") delete o[k]; return o; };
export const serverTimestamp = () => "__TS__";
export const deleteField = () => "__DEL__";
export const setDoc = async (r, d, opt) => { (store[r.c] ||= {}); store[r.c][r.id] = dropDel(opt?.merge ? { ...store[r.c][r.id], ...clean(d) } : clean(d)); fire(); };
export const updateDoc = async (r, d) => { if (!store[r.c]?.[r.id]) throw new Error("no doc"); Object.assign(store[r.c][r.id], clean(d)); fire(); };
export const addDoc = async (cr, d) => { const id = "auto" + (++n); (store[cr.c] ||= {})[id] = clean(d); fire(); return { id }; };
export const deleteDoc = async (r) => { delete store[r.c][r.id]; fire(); };
export const writeBatch = () => { const ops = []; return { update: (r, d) => ops.push([r, d]), commit: async () => { for (const [r, d] of ops) Object.assign(store[r.c][r.id], d); fire(); } }; };
