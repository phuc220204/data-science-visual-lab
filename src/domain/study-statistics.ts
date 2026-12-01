const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
const mean = (values: readonly number[]) => total(values) / values.length;

export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function screenTest(prevalence: number, sensitivity: number, falsePositive: number) {
  const tp = prevalence * sensitivity;
  const fp = (1 - prevalence) * falsePositive;
  return { tp, fp, posterior: tp + fp ? tp / (tp + fp) : null };
}

export function simulateDice(sides: number, rolls: number, seed: number) {
  const random = seeded(seed);
  const counts = Array.from({ length: sides }, () => 0);
  for (let roll = 0; roll < rolls; roll += 1) counts[Math.floor(random() * sides)] += 1;
  return { counts, expectation: (sides + 1) / 2, variance: (sides ** 2 - 1) / 12 };
}

export function pearson(points: readonly (readonly [number, number])[]) {
  const x = mean(points.map(point => point[0]));
  const y = mean(points.map(point => point[1]));
  const moments = points.reduce(([xx, yy, xy], [first, second]) => {
    const a = first - x;
    const b = second - y;
    return [xx + a * a, yy + b * b, xy + a * b];
  }, [0, 0, 0]);
  return moments[0] && moments[1] ? moments[2] / Math.sqrt(moments[0] * moments[1]) : null;
}

function ranks(values: readonly number[]) {
  const sorted = values.map((value, index) => ({ value, index })).sort((a, b) => a.value - b.value);
  const result = new Array<number>(sorted.length);
  for (let start = 0; start < sorted.length;) {
    let end = start + 1;
    while (end < sorted.length && sorted[start].value === sorted[end].value) end += 1;
    for (let index = start; index < end; index += 1) result[sorted[index].index] = (start + end + 1) / 2;
    start = end;
  }
  return result;
}

export function association(points: readonly (readonly [number, number])[]) {
  const x = ranks(points.map(point => point[0]));
  const y = ranks(points.map(point => point[1]));
  let concordant = 0, discordant = 0, tiedX = 0, tiedY = 0;
  for (let i = 0; i < x.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const dx = x[i] - x[j], dy = y[i] - y[j];
      if (!dx && !dy) continue;
      if (!dx) tiedX += 1;
      else if (!dy) tiedY += 1;
      else if (dx * dy > 0) concordant += 1;
      else discordant += 1;
    }
  }
  const comparable = concordant + discordant;
  const divisor = Math.sqrt((comparable + tiedX) * (comparable + tiedY));
  return {
    pearson: pearson(points), spearman: pearson(x.map((rank, i) => [rank, y[i]])),
    kendall: divisor ? (concordant - discordant) / divisor : null,
  };
}

// Complete enumeration of label assignments preserves tied observations.
export function mannWhitney(a: readonly number[], b: readonly number[]) {
  const pooled = ranks([...a, ...b]);
  const offset = a.length * (a.length + 1) / 2;
  const u = total(pooled.slice(0, a.length)) - offset;
  const expected = a.length * b.length / 2;
  const margin = Math.abs(u - expected) - 1e-10;
  let all = 0, atLeast = 0;
  function visit(start: number, remaining: number, sum: number) {
    if (remaining === 0) {
      all += 1;
      if (Math.abs(sum - offset - expected) >= margin) atLeast += 1;
      return;
    }
    for (let i = start; i <= pooled.length - remaining; i += 1) visit(i + 1, remaining - 1, sum + pooled[i]);
  }
  visit(0, a.length, 0);
  return { u, p: atLeast / all, rankBiserial: 2 * u / (a.length * b.length) - 1 };
}

const lanczos = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406,
  12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];

function logGamma(value: number) {
  const z = value - 1;
  let a = 0.9999999999998099;
  for (const [i, coefficient] of lanczos.entries()) a += coefficient / (z + i + 1);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

function tCentral(t: number, df: number) {
  const scale = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
  // x = sqrt(df) tan(theta) keeps the integration interval bounded in the tail.
  const end = Math.atan(t / Math.sqrt(df));
  const density = (theta: number) => 2 * Math.sqrt(df) * scale * Math.cos(theta) ** (df - 1);
  const n = 192;
  let sum = density(0) + density(end);
  for (let i = 1; i < n; i += 1) sum += (i % 2 ? 4 : 2) * density(end * i / n);
  return Math.min(1, Math.max(0, sum * end / (3 * n)));
}

export function welch(a: readonly number[], b: readonly number[]) {
  const am = mean(a), bm = mean(b);
  const av = total(a.map(value => (value - am) ** 2)) / (a.length - 1);
  const bv = total(b.map(value => (value - bm) ** 2)) / (b.length - 1);
  const diff = bm - am, as = av / a.length, bs = bv / b.length;
  const se = Math.sqrt(as + bs);
  if (!se) return { diff, se, t: null, df: null, p: null, low: null, high: null, d: null };
  const t = diff / se;
  const df = (as + bs) ** 2 / (as ** 2 / (a.length - 1) + bs ** 2 / (b.length - 1));
  let low = 0, high = 32;
  for (let i = 0; i < 32; i += 1) {
    const mid = (low + high) / 2;
    if (tCentral(mid, df) < 0.95) low = mid;
    else high = mid;
  }
  const width = se * (low + high) / 2;
  return { diff, se, t, df, p: 1 - tCentral(Math.abs(t), df), low: diff - width, high: diff + width,
    d: diff / Math.sqrt(((a.length - 1) * av + (b.length - 1) * bv) / (a.length + b.length - 2)) };
}

function normalTwoSided(z: number) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  return Math.min(1, (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t -
    0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
}
function wilson(p: number, n: number) {
  const z = 1.959963984540054;
  const correction = 1 + z ** 2 / n;
  const center = (p + z ** 2 / (2 * n)) / correction;
  const half = z / correction * Math.sqrt(p * (1 - p) / n + z ** 2 / (4 * n ** 2));
  return [center - half, center + half];
}
export function compareConversion(a: number, n: number, b: number, m: number) {
  const control = a / n, treatment = b / m, pooled = (a + b) / (n + m);
  const diff = treatment - control;
  const se = Math.sqrt(pooled * (1 - pooled) * (1 / n + 1 / m));
  const [al, au] = wilson(control, n), [bl, bu] = wilson(treatment, m);
  return {
    control, treatment, diff, lift: control ? diff / control : null, p: se ? normalTwoSided(diff / se) : null,
    low: diff - Math.hypot(treatment - bl, au - control), high: diff + Math.hypot(bu - treatment, control - al),
  };
}
