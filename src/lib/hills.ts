// The four hills of the Grassfield wallpaper: the geometry of grassfield/ui/Grassfield/Ui/Artwork.js (HILL_X, HILL_KNOTS,
// HILLS, hillSlopes). Each line passes through six heights, joined by a natural cubic spline, so it has no corner.
const X = [0, 0.14, 0.36, 0.6, 0.84, 1];
const HILLS = [
  { base: 0.62, amp: 0.1, knots: [0, 0.72, 0.25, 1.08, -0.15, -0.76] },
  { base: 0.72, amp: 0.09, knots: [0.96, 1.08, -0.11, 0.51, -0.21, -0.83] },
  { base: 0.82, amp: 0.08, knots: [0.52, 0.89, -0.42, 0.07, 0.1, 0.31] },
  { base: 0.92, amp: 0.06, knots: [-0.76, 0.4, -0.2, 0.46, 0.33, 0.99] },
];

/** The slope at each knot of the natural cubic spline through (X, ys). */
function slopes(ys: number[]) {
  const n = X.length;
  const h = X.slice(1).map((x, i) => x - X[i]!);
  const m = new Array<number>(n).fill(0);
  const diag = new Array<number>(n).fill(1);
  const upper = new Array<number>(n).fill(0);
  const right = new Array<number>(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const k = h[i - 1]! / diag[i - 1]!;
    diag[i] = 2 * (h[i - 1]! + h[i]!) - k * upper[i - 1]!;
    upper[i] = h[i]!;
    right[i] = 6 * ((ys[i + 1]! - ys[i]!) / h[i]! - (ys[i]! - ys[i - 1]!) / h[i - 1]!) - k * right[i - 1]!;
  }
  for (let i = n - 2; i > 0; i--) m[i] = (right[i]! - upper[i]! * m[i + 1]!) / diag[i]!;
  const out: number[] = [];
  for (let i = 0; i < n - 1; i++) out.push((ys[i + 1]! - ys[i]!) / h[i]! - (h[i]! * (2 * m[i]! + m[i + 1]!)) / 6);
  out.push((ys[n - 1]! - ys[n - 2]!) / h[n - 2]! + (h[n - 2]! * (m[n - 2]! + 2 * m[n - 1]!)) / 6);
  return out;
}

/** The hills as SVG paths for a picture of w × h, the far one first, each closed along the bottom. */
export function hillPaths(w: number, h: number): string[] {
  return HILLS.map(({ base, amp, knots }) => {
    const ys = knots.map((k) => base - amp * k);
    const sl = slopes(ys);
    const p = (x: number, y: number) => `${(w * x).toFixed(1)} ${(h * y).toFixed(1)}`;
    let d = `M${p(0, ys[0]!)}`;
    for (let i = 0; i < X.length - 1; i++) {
      const [x0, x1] = [X[i]!, X[i + 1]!];
      const third = (x1 - x0) / 3;
      d += `C${p(x0 + third, ys[i]! + sl[i]! * third)} ${p(x1 - third, ys[i + 1]! - sl[i + 1]! * third)} ${p(x1, ys[i + 1]!)}`;
    }
    return `${d}L${w} ${h}L0 ${h}Z`;
  });
}
