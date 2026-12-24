/**
 * The outline of Mephi. Idle he is a circle, switched on he has the shape he was drawn with. Both have an edge that slowly changes and turns, while his eyes keep their place.
 * Everything is measured from his middle, in a drawing that goes from -215 to 215.
 */

/** Chosen by the learner. `noise`: how uneven the edge is. `flow`: how fast it changes. `turn`: degrees a second, to the left. `change`: milliseconds from one shape to the other. */
export const LOOK = { noise: 0.095, onNoise: 1.05, bumps: 2.3, flow: 0.35, turn: -8, change: 600 } as const;

const N = 120, TAU = Math.PI * 2, ROUND = 172;
/** How far his drawn shape reaches from the middle, in 120 directions, clockwise from the right. */
const SHAPE = [
  198.4, 189.2, 182.3, 177.2, 173, 169.9, 167.5, 165.6, 164, 162.5, 161.2, 160.2, 159.5, 159.4, 159.6, 160.3, 161.6, 163.3, 165.7, 168.7, 172.4, 177, 182.5, 189, 196.4,
  204.4, 211, 206.2, 197.3, 188.2, 180.2, 174.7, 169.9, 165.7, 162.1, 158.9, 156.2, 154.1, 152.4, 151.3, 150.6, 150.4, 150.6, 151.5, 152.8, 154.7, 157.2, 160.2, 163.7,
  167.7, 172.2, 177.1, 182.4, 187.9, 193.7, 202.4, 211.5, 214.1, 207.6, 199.1, 192, 187.5, 184, 180.8, 177.8, 175, 172.5, 170.1, 167.9, 165.8, 163.9, 161.5, 159.5,
  158.6, 158.7, 159.6, 161.5, 164.1, 167.6, 171.8, 176.6, 182, 187.8, 193.4, 198.7, 204.2, 208.1, 204.7, 195.4, 186.3, 178, 170.8, 164.6, 159.5, 155.5, 152.2, 149.7,
  147.8, 146.6, 145.8, 145.6, 145.8, 146.4, 147.4, 148.9, 150.7, 153, 155.5, 158.5, 161.9, 165.8, 170.3, 175.4, 181.2, 187.6, 194.8, 202.5, 210, 212.6, 207.4,
];
/** How far the edge has to be from the middle so that it never cuts into an eye. 0 where there is none. */
const NEED = [
  113.3, 112.2, 110.9, 109.3, 107.5, 105.5, 103.3, 99.8, 91.5, 81.7, 74.8, 65.4, 54.6, 44.6, 38, 34.4, 30.9, 24.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 34.8, 38.4,
  41.9, 45.4, 51.5, 55.2, 61.5, 68, 74.4, 80.5, 86.4, 92.1, 97.2, 100.6, 104.4, 106.5, 108.6, 110.5, 112.1, 113.5, 114.6, 115.5, 116.2, 116.6, 116.7, 116.5, 116.1,
  115.5, 114.6, 113.4, 112, 110.3, 108.4, 106.4, 104.2, 98.1, 92.7, 87.9, 83.3, 80.2, 75.5, 72.3, 69.1, 64.5, 61.6, 58.9, 56.2, 53.6, 50.8, 47.6, 44.1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 66.4, 76.5, 86.2, 91.8, 94.5, 96.6, 99.6, 101.6, 103.6, 105.4, 107, 108.3, 109.4, 110.5, 111.6, 112.7, 113.5, 114.3, 114.8, 115.1, 115.1, 115,
  114.6, 114.1,
];
/** The whites of his eyes. They are holes, so the surface shows through. */
const EYES = "M-11.7 18.4L-14.5 21.1L-17.7 23.5L-21.0 25.6L-24.5 27.4L-28.1 29.0L-31.8 30.5L-35.5 31.8L-39.3 32.9L-43.1 34.0L-46.9 34.9L-50.8 35.7L-54.7 36.3L-58.6 36.7L-62.5 36.9L-66.5 36.8L-70.4 36.5L-74.3 36.0L-78.2 35.3L-82.0 34.4L-85.8 33.2L-89.4 31.7L-92.9 29.8L-96.2 27.6L-99.1 25.0L-101.4 21.8L-100.7 18.1L-97.9 15.3L-95.0 12.6L-92.2 9.8L-89.5 7.0L-86.8 4.1L-84.0 1.3L-81.2 -1.5L-78.3 -4.1L-75.3 -6.7L-72.1 -9.0L-68.8 -11.2L-65.4 -13.1L-61.9 -14.9L-58.3 -16.6L-54.7 -18.1L-51.0 -19.6L-47.3 -20.9L-43.5 -22.0L-39.7 -22.9L-35.8 -23.3L-31.8 -23.0L-28.0 -22.1L-24.4 -20.5L-21.3 -18.1L-18.8 -15.0L-16.7 -11.7L-15.2 -8.1L-14.1 -4.3L-12.9 -0.5L-11.7 3.2L-10.7 7.1L-10.1 11.0L-10.1 14.9ZM87.7 -5.7L84.2 -4.1L80.7 -2.5L77.1 -0.9L73.5 0.5L69.9 2.0L66.3 3.3L62.6 4.6L58.8 5.6L55.0 5.8L51.1 6.0L47.2 6.2L43.3 6.5L39.4 6.7L35.6 7.0L31.7 7.2L27.8 7.3L23.9 7.3L20.0 7.1L16.2 6.5L12.5 5.4L9.6 2.9L9.1 -0.9L10.5 -4.5L12.6 -7.7L14.9 -10.8L17.3 -13.9L19.6 -17.0L21.9 -20.1L24.3 -23.2L26.7 -26.3L29.2 -29.3L31.7 -32.2L34.5 -34.9L37.5 -37.4L40.6 -39.8L43.9 -41.8L47.4 -43.5L50.9 -45.2L54.4 -46.8L58.0 -48.2L61.7 -49.4L65.5 -50.3L69.4 -50.7L73.2 -50.3L76.9 -48.9L80.1 -46.8L83.5 -44.8L86.8 -42.9L89.7 -40.3L91.9 -37.1L94.0 -33.8L96.0 -30.5L97.9 -27.1L99.4 -23.5L100.1 -19.7L99.2 -16.0L96.9 -12.8L94.1 -10.2L91.0 -7.9Z";
/** x, y and radius. */
export const PUPILS = [[-36.8,-3.6,23.1],[72,-33,22.3]];

/* Perlin noise. Going round a circle in it closes the outline without a seam. */
const perm = (() => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  return [...p, ...p];
})();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const grad = (hash: number, x: number, y: number, z: number) => {
  const h = hash & 15, u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return (h & 1 ? -u : u) + (h & 2 ? -v : v);
};
function noise(px: number, py: number, pz: number): number {
  const X = Math.floor(px) & 255, Y = Math.floor(py) & 255, Z = Math.floor(pz) & 255;
  const x = px - Math.floor(px), y = py - Math.floor(py), z = pz - Math.floor(pz), u = fade(x), v = fade(y), w = fade(z);
  const A = perm[X] + Y, B = perm[X + 1] + Y, a = perm[A] + Z, b = perm[A + 1] + Z, c = perm[B] + Z, d = perm[B + 1] + Z;
  const layer = (k: number) => mix(mix(grad(perm[a + k], x, y, z - k), grad(perm[c + k], x - 1, y, z - k), u), mix(grad(perm[b + k], x, y - 1, z - k), grad(perm[d + k], x - 1, y - 1, z - k), u), v);
  return mix(layer(0), layer(1), w);
}
const shapeAt = (angle: number) => {
  const at = ((((angle / TAU) * N) % N) + N) % N, i = Math.floor(at);
  return mix(SHAPE[i % N], SHAPE[(i + 1) % N], at - i);
};

/** Distances of the edge from the middle. `on`: 0 idle, 1 switched on. `spin` turns the noise and `pose` the shape, both in radians. `phase`: how far the noise has changed. */
export function edge(on: number, spin: number, pose: number, phase: number): number[] {
  const amount = LOOK.noise * 1.5 * mix(1, LOOK.onNoise, on);
  return SHAPE.map((_, i) => {
    const a = (i / N) * TAU, b = a - spin;
    const r = mix(ROUND, shapeAt(a - pose), on) * (1 + amount * noise(Math.cos(b) * LOOK.bumps + 9.3, Math.sin(b) * LOOK.bumps + 4.7, phase));
    if (!NEED[i]) return r;
    // Bulges around the eye softly instead of stopping at it.
    const d = r - NEED[i];
    return NEED[i] + (d + Math.sqrt(d * d + 60)) / 2;
  });
}

/** The path to draw, eyes included. */
export function outline(on: number, spin: number, pose: number, phase: number): string {
  const points = edge(on, spin, pose, phase).map((r, i) => [Math.cos((i / N) * TAU) * r, Math.sin((i / N) * TAU) * r]);
  const half = (p: number[], q: number[]) => `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  return `M${half(points[N - 1], points[0])}${points.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${half(p, points[(i + 1) % N])}`).join("")}Z${EYES}`;
}
