import { pad } from './format';

/** رقم مرجعي بصيغة WT-YYMMDD-XXXXX */
export function generateReference(now = new Date()): string {
  const yy = String(now.getFullYear()).slice(2);
  const rnd = Math.floor(10000 + Math.random() * 90000);
  return `WT-${yy}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${rnd}`;
}

export const REFERENCE_PATTERN = /^WT-\d{6}-\d{5}$/;
