import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalPdf,
  normalCdf,
  computeDistributionStats,
  generateGaussianPoints,
  projectIsometricPoint,
  buildPavilionEdges,
  filterProjects,
  validateCommissionForm,
} from './statistics';
import { CASE_STUDY_DOSSIERS } from './monograph-data';

test('standard normal PDF peaks at 1/sqrt(2*pi) around 0.3989', () => {
  const peak = normalPdf(0, 0, 1);
  assert.ok(Math.abs(peak - 0.39894228) < 1e-5);
});

test('standard normal CDF returns 0.5 at mean and ~0.975 at +1.96 sigma', () => {
  assert.ok(Math.abs(normalCdf(0, 0, 1) - 0.5) < 1e-6);
  assert.ok(Math.abs(normalCdf(1.96, 0, 1) - 0.9750021) < 1e-4);
  assert.ok(Math.abs(normalCdf(-1.96, 0, 1) - 0.0249979) < 1e-4);
});

test('computeDistributionStats calculates exact variance, 95% CI, and p-value', () => {
  const stats = computeDistributionStats(1.5, 0.8);
  assert.ok(Math.abs(stats.variance - 0.64) < 1e-6);
  assert.ok(Math.abs(stats.ci95Low - (1.5 - 1.96 * 0.8)) < 1e-6);
  assert.ok(Math.abs(stats.ci95High - (1.5 + 1.96 * 0.8)) < 1e-6);
  assert.ok(Math.abs(stats.pWithinOneSigma - 0.682689) < 1e-3);
  assert.ok(stats.pTailBeyondZero > 0.05 && stats.pTailBeyondZero < 0.07);
});

test('generateGaussianPoints returns expected count and symmetry around mean', () => {
  const pts = generateGaussianPoints(0, 1, -4, 4, 80);
  assert.equal(pts.length, 81);
  assert.ok(Math.abs(pts[0].y - pts[pts.length - 1].y) < 1e-10);
});

test('isometric projection responds deterministically to rotation and elevation', () => {
  const origin = projectIsometricPoint({ x: 0, y: 0, z: 0 }, 35, 25, 100, 200, 150);
  assert.equal(origin.x, 200);
  assert.equal(origin.y, 150);

  const p0 = projectIsometricPoint({ x: 1, y: 0, z: 0 }, 0, 30, 100, 0, 0);
  const p90 = projectIsometricPoint({ x: 1, y: 0, z: 0 }, 90, 30, 100, 0, 0);
  assert.ok(Math.abs(p0.x - 100) < 1e-6);
  assert.ok(Math.abs(p90.x) < 1e-6);
  assert.ok(buildPavilionEdges().length > 40);
});

test('filterProjects returns all 6 dossiers for ALL and exact subsets per category', () => {
  assert.equal(filterProjects(CASE_STUDY_DOSSIERS, 'ALL').length, 6);
  assert.equal(filterProjects(CASE_STUDY_DOSSIERS, 'INTERACTIVE WEB').length, 2);
  assert.equal(filterProjects(CASE_STUDY_DOSSIERS, 'UI/UX & 3D').length, 2);
  assert.equal(filterProjects(CASE_STUDY_DOSSIERS, 'DATA & AI').length, 2);
});

test('validateCommissionForm rejects empty fields and accepts valid submissions', () => {
  const invalid = validateCommissionForm({
    name: ' ',
    email: 'invalid-email',
    scopes: [],
    brief: 'too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.scopes);
  assert.ok(invalid.errors.brief);

  const valid = validateCommissionForm({
    name: 'Studio Nord Zurich',
    email: 'hello@studionord.ch',
    scopes: ['UI/UX DESIGN', 'CREATIVE WEB / WEBGL'],
    brief: 'Commissioning an interactive monograph for our 2026 product launch.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
