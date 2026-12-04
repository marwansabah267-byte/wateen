import type { ReportRow } from '@/data/types';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));

/**
 * موضع القيمة نسبةً للمعدل المرجعي على شريط (0–1)، والحدود المرسومة.
 * يدعم «30 – 100» و«> 90» و«≥ 95» و«< 130/80» (الأخير بلا شريط لأنه قيمتان).
 */
export function rangePosition(row: ReportRow): { pos: number; lo: number; hi: number } | null {
  if (row.value.includes('/')) return null;
  const v = num(row.value);
  if (Number.isNaN(v)) return null;
  const r = row.range.trim();
  const m = r.match(/^([\d.]+)\s*[–-]\s*([\d.]+)$/);
  let min: number;
  let max: number;
  if (m) {
    min = Number(m[1]);
    max = Number(m[2]);
  } else if (/^[>≥]/.test(r)) {
    min = num(r);
    max = min * 1.6;
  } else if (/^[<≤]/.test(r)) {
    max = num(r);
    min = 0;
  } else return null;
  // الشريط يمتد 25% قبل وبعد المعدل الطبيعي
  const span = max - min;
  const from = min - span * 0.5;
  const to = max + span * 0.5;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return { pos: clamp((v - from) / (to - from)), lo: clamp((min - from) / (to - from)), hi: clamp((max - from) / (to - from)) };
}

/** رابط مشاركة آمن مؤقت (محاكاة) صالح 72 ساعة */
export function makeShareLink(reportId: string) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let token = '';
  for (let i = 0; i < 12; i++) token += alphabet[Math.floor(Math.random() * alphabet.length)];
  const expires = new Date(Date.now() + 72 * 3600_000);
  return { url: `https://wateen.health/r/${token}`, expires, reportId };
}
