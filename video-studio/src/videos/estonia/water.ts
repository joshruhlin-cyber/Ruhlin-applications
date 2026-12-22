// Water lying on the car deck, seen in cross-section: the part of the deck rectangle below a world-level surface.
export type P = [number, number]; // [z, y] in ship coordinates

export const DECK = { z: 1.85, floor: 0.62, top: 2.38 };

const clip = (poly: P[], f: (p: P) => number): P[] => {
  const out: P[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if (fa * fb < 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out;
};

const area = (p: P[]) =>
  Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2;

/** roll = the ship's rotation about its long axis; fill = 0..1 of the deck's cross-section. */
export const waterShape = (roll: number, fill: number): P[] => {
  const rect: P[] = [[-DECK.z, DECK.floor], [DECK.z, DECK.floor], [DECK.z, DECK.top], [-DECK.z, DECK.top]];
  const target = area(rect) * fill;
  // World height of a ship point after rotating about x: y cos(roll) - z sin(roll).
  const height = (p: P) => p[1] * Math.cos(roll) - p[0] * Math.sin(roll);
  let lo = -6, hi = 6;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (area(clip(rect, (p) => height(p) - mid)) < target) lo = mid;
    else hi = mid;
  }
  return clip(rect, (p) => height(p) - lo);
};
