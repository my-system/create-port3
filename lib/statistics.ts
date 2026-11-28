import type { CaseStudyDossier, ProjectCategory, CommissionScope } from './monograph-data';

/**
 * Pure statistical, geometric, filtering, and validation functions
 * decoupled from React UI components for deterministic unit testing.
 */

export interface GaussianPoint {
  x: number;
  y: number;
}

export interface DistributionTelemetry {
  mean: number;
  stdDev: number;
  variance: number;
  peakDensity: number;
  ci95Low: number;
  ci95High: number;
  pWithinOneSigma: number;
  pTailBeyondZero: number;
  zScoreAtZero: number;
}

/**
 * Abramowitz & Stegun approximation (formula 7.1.26) for the error function erf(x).
 * Maximum error < 1.5e-7.
 */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const t = 1 / (1 + p * absX);
  const poly = ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t;
  const y = 1 - poly * Math.exp(-absX * absX);
  return sign * y;
}

/**
 * Normal (Gaussian) probability density function f(x; mu, sigma).
 */
export function normalPdf(x: number, mean: number, stdDev: number): number {
  const safeSigma = Math.max(stdDev, 0.05);
  const coeff = 1 / (safeSigma * Math.sqrt(2 * Math.PI));
  const exponent = -0.5 * Math.pow((x - mean) / safeSigma, 2);
  return coeff * Math.exp(exponent);
}

/**
 * Normal cumulative distribution function Phi((x - mu) / sigma).
 */
export function normalCdf(x: number, mean: number, stdDev: number): number {
  const safeSigma = Math.max(stdDev, 0.05);
  return 0.5 * (1 + erf((x - mean) / (safeSigma * Math.SQRT2)));
}

/**
 * Computes exact real-time statistical telemetry for the Gaussian Distribution Plotter.
 */
export function computeDistributionStats(
  mean: number,
  stdDev: number
): DistributionTelemetry {
  const safeSigma = Math.max(stdDev, 0.2);
  const variance = safeSigma * safeSigma;
  const peakDensity = normalPdf(mean, mean, safeSigma);
  const ci95Low = mean - 1.96 * safeSigma;
  const ci95High = mean + 1.96 * safeSigma;
  const pWithinOneSigma =
    normalCdf(mean + safeSigma, mean, safeSigma) -
    normalCdf(mean - safeSigma, mean, safeSigma);
  // Two-tailed p-value testing H0: mu = 0 for a single-observation z = |mean / sigma|
  const zScoreAtZero = mean / safeSigma;
  const pTailBeyondZero = 2 * (1 - normalCdf(Math.abs(zScoreAtZero), 0, 1));

  return {
    mean,
    stdDev: safeSigma,
    variance,
    peakDensity,
    ci95Low,
    ci95High,
    pWithinOneSigma,
    pTailBeyondZero,
    zScoreAtZero,
  };
}

/**
 * Samples evenly spaced (x, pdf(x)) points across [xMin, xMax].
 */
export function generateGaussianPoints(
  mean: number,
  stdDev: number,
  xMin = -5,
  xMax = 5,
  steps = 120
): GaussianPoint[] {
  const points: GaussianPoint[] = [];
  const safeSteps = Math.max(steps, 10);
  const dx = (xMax - xMin) / safeSteps;
  for (let i = 0; i <= safeSteps; i++) {
    const x = xMin + i * dx;
    points.push({ x, y: normalPdf(x, mean, stdDev) });
  }
  return points;
}

/**
 * 3D point & isometric orthographic projection for the Architectural Pavilion drafting canvas.
 */
export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
  depth: number;
}

export interface WireframeEdge {
  from: Point3D;
  to: Point3D;
  accent?: boolean;
  dashed?: boolean;
}

/**
 * Projects a 3D architectural coordinate into 2D canvas space using yaw (rotationDeg)
 * and pitch (elevationDeg) orthographic projection.
 */
export function projectIsometricPoint(
  point: Point3D,
  rotationDeg: number,
  elevationDeg: number,
  scale: number,
  centerX: number,
  centerY: number
): Point2D {
  const yaw = (rotationDeg * Math.PI) / 180;
  const pitch = (elevationDeg * Math.PI) / 180;

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  // Rotate around vertical Y axis
  const rx = point.x * cosY - point.z * sinY;
  const rz = point.x * sinY + point.z * cosY;

  // Tilt by elevation pitch around X axis
  const ry = point.y * cosP - rz * sinP;
  const depth = point.y * sinP + rz * cosP;

  return {
    x: centerX + rx * scale,
    y: centerY - ry * scale,
    depth,
  };
}

/**
 * Generates an architectural modernist monograph pavilion (plinth, colonnade,
 * cantilevered roof slab, skylight oculus, and subtle datum reference grid).
 */
export function buildPavilionEdges(): WireframeEdge[] {
  const edges: WireframeEdge[] = [];

  const addBox = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    accent = false
  ) => {
    const v: Point3D[] = [
      { x: x0, y: y0, z: z0 },
      { x: x1, y: y0, z: z0 },
      { x: x1, y: y0, z: z1 },
      { x: x0, y: y0, z: z1 },
      { x: x0, y: y1, z: z0 },
      { x: x1, y: y1, z: z0 },
      { x: x1, y: y1, z: z1 },
      { x: x0, y: y1, z: z1 },
    ];
    const pairs: Array<[number, number]> = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    for (const [a, b] of pairs) {
      edges.push({ from: v[a], to: v[b], accent });
    }
  };

  // Datum ground grid (dashed)
  for (let i = -2; i <= 2; i++) {
    edges.push({
      from: { x: i * 0.9, y: -0.75, z: -1.8 },
      to: { x: i * 0.9, y: -0.75, z: 1.8 },
      dashed: true,
    });
    edges.push({
      from: { x: -1.8, y: -0.75, z: i * 0.9 },
      to: { x: 1.8, y: -0.75, z: i * 0.9 },
      dashed: true,
    });
  }

  // Stepped travertine plinth
  addBox(-1.45, -0.75, -1.05, 1.45, -0.52, 1.05, false);
  addBox(-1.25, -0.52, -0.88, 1.25, -0.36, 0.88, false);

  // Inner gallery monolith core (terracotta architectural accent)
  addBox(-0.62, -0.36, -0.44, 0.28, 0.62, 0.36, true);

  // Four slender structural perimeter columns
  const columnCoords: Array<[number, number]> = [
    [-1.12, -0.74],
    [1.12, -0.74],
    [1.12, 0.74],
    [-1.12, 0.74],
    [0.52, -0.74],
    [0.52, 0.74],
  ];
  for (const [cx, cz] of columnCoords) {
    edges.push({
      from: { x: cx, y: -0.36, z: cz },
      to: { x: cx, y: 0.64, z: cz },
    });
  }

  // Cantilevered upper roof slab
  addBox(-1.38, 0.64, -0.96, 1.52, 0.82, 0.96, false);

  // Roof clerestory / skylight lantern (accented)
  addBox(-0.36, 0.82, -0.32, 0.72, 1.06, 0.32, true);

  // Architectural diagonal truss / golden-ratio tension line
  edges.push({
    from: { x: -1.12, y: 0.64, z: 0.74 },
    to: { x: 1.52, y: 0.82, z: -0.96 },
    accent: true,
    dashed: true,
  });

  return edges;
}

/**
 * Deterministic filter for Case-Study Dossiers on Folio 02 (Works).
 */
export function filterProjects(
  dossiers: CaseStudyDossier[],
  category: ProjectCategory
): CaseStudyDossier[] {
  if (category === 'ALL') return dossiers;
  return dossiers.filter((item) => item.category === category);
}

/**
 * Commission slip input & validation logic for Folio 05 (Booking).
 */
export interface CommissionFormInput {
  name: string;
  email: string;
  scopes: CommissionScope[];
  brief: string;
}

export interface CommissionValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'scopes' | 'brief', string>>;
}

export function validateCommissionForm(
  input: CommissionFormInput
): CommissionValidationResult {
  const errors: CommissionValidationResult['errors'] = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please enter your name or organization (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email.trim() || !emailPattern.test(input.email.trim())) {
    errors.email = 'Please provide a valid work or studio email address.';
  }

  if (input.scopes.length === 0) {
    errors.scopes = 'Select at least one commission scope.';
  }

  if (!input.brief.trim() || input.brief.trim().length < 12) {
    errors.brief = 'Please share a concise project brief (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
