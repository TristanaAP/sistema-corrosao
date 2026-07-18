export type SampleShape = 'cilindrica' | 'cubica' | 'retangular' | '';

export interface SampleArea {
  shape: SampleShape;
  h: string;
  diameter: string;
  l: string;
  w: string;
  area: number | null;
  solutionQty: number | null;
}

export interface SampleMass {
  density: string;
  massInitial: string;
  massFinal: string;
  corrosionRate: number | null;
}

export interface SampleElectro {
  currentValue: string;
  currentExp: string;
  electrodeArea: string;
  atomicMass: string;
  electrons: string;
  density: string;
  tc: number | null;
}

export interface LabSample {
  area: SampleArea;
  mass: SampleMass;
  electro: SampleElectro;
}

export interface LabData {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  testTimeHours: number | null;
  samples: LabSample[];
}

export const defaultSample = (): LabSample => ({
  area: { shape: '', h: '', diameter: '', l: '', w: '', area: null, solutionQty: null },
  mass: { density: '', massInitial: '', massFinal: '', corrosionRate: null },
  electro: { currentValue: '', currentExp: '-6', electrodeArea: '', atomicMass: '', electrons: '', density: '', tc: null },
});

export const defaultLabData = (): LabData => ({
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
  testTimeHours: null,
  samples: Array.from({ length: 5 }, defaultSample),
});

// ── Formulas ──────────────────────────────────────────────────────────────────

export function calcTestTime(startDate: string, startTime: string, endDate: string, endTime: string): number | null {
  if (!startDate || !startTime || !endDate || !endTime) return null;
  const start = new Date(`${startDate}T${startTime}`);
  const end = new Date(`${endDate}T${endTime}`);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  const hours = (end.getTime() - start.getTime()) / (1000 * 3600);
  return hours > 0 ? hours : null;
}

export function calcArea(s: SampleArea): { area: number | null; solutionQty: number | null } {
  const H = parseFloat(s.h);
  const D = parseFloat(s.diameter);
  const L = parseFloat(s.l);
  const W = parseFloat(s.w);
  const SOLUTION_RATIO = 20; // 20 ml per cm²

  let area: number | null = null;

  if (s.shape === 'cilindrica' && !isNaN(H) && !isNaN(D) && H > 0 && D > 0) {
    // Lateral surface + one circular face (open bottom)
    area = Math.PI * D * H + Math.PI * (D / 2) ** 2;
  } else if (s.shape === 'cubica' && !isNaN(H) && !isNaN(L) && H > 0 && L > 0) {
    // 4 lateral faces + top face (open bottom)
    area = 4 * L * H + L * L;
  } else if (s.shape === 'retangular' && !isNaN(H) && !isNaN(L) && !isNaN(W) && H > 0 && L > 0 && W > 0) {
    // Full surface area of rectangular box
    area = 2 * (L * W + L * H + W * H);
  }

  return {
    area,
    solutionQty: area !== null ? area * SOLUTION_RATIO : null,
  };
}

export function calcCorrosionRate(mass: SampleMass, area: number | null, timeHours: number | null): number | null {
  const K = 87600; // constant for mm/year (ASTM G31)
  const rho = parseFloat(mass.density);
  const mi = parseFloat(mass.massInitial);
  const mf = parseFloat(mass.massFinal);
  if (isNaN(rho) || isNaN(mi) || isNaN(mf) || !area || !timeHours) return null;
  const W = mi - mf;
  if (W <= 0 || rho <= 0 || area <= 0 || timeHours <= 0) return null;
  return (K * W) / (rho * area * timeHours);
}

export function calcElectroTC(e: SampleElectro): number | null {
  const K = 3.272e-3; // constant for mm/year (ASTM G102)
  const I = parseFloat(e.currentValue) * Math.pow(10, parseFloat(e.currentExp));
  const A = parseFloat(e.electrodeArea);
  const MA = parseFloat(e.atomicMass);
  const n = parseFloat(e.electrons);
  const D = parseFloat(e.density);
  if (isNaN(I) || isNaN(A) || isNaN(MA) || isNaN(n) || isNaN(D)) return null;
  if (A <= 0 || n <= 0 || D <= 0) return null;
  const icorr = I / A; // µA/cm² (I already in µA due to 10^exp)
  const EW = MA / n;
  return K * icorr * EW / D;
}

export function calcStats(values: (number | null)[]): { mean: number | null; stdDev: number | null } {
  const valid = values.filter((v): v is number => v !== null && !isNaN(v));
  if (valid.length === 0) return { mean: null, stdDev: null };
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  if (valid.length === 1) return { mean, stdDev: null };
  const variance = valid.reduce((acc, v) => acc + (v - mean) ** 2, 0) / valid.length;
  return { mean, stdDev: Math.sqrt(variance) };
}

export function fmt(n: number | null, decimals = 6): string {
  if (n === null || isNaN(n)) return '-';
  return n.toFixed(decimals);
}
