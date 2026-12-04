export type Pt = [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const routeLength = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);

/** النقطة على المسار عند نسبة t (0–1) مع المقطع المقطوع حتى تلك النقطة */
export function pointAlong(pts: Pt[], t: number): { at: Pt; traveled: Pt[] } {
  const total = routeLength(pts);
  let left = Math.min(Math.max(t, 0), 1) * total;
  const traveled: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const seg = dist(pts[i - 1], pts[i]);
    if (left <= seg) {
      const r = seg ? left / seg : 0;
      const at: Pt = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r];
      traveled.push(at);
      return { at, traveled };
    }
    left -= seg;
    traveled.push(pts[i]);
  }
  return { at: pts[pts.length - 1], traveled };
}

export const toPoints = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
