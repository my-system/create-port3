import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Security Rules Structural & Dirty-Dozen Contract Verification Suite.
 * Verifies that every invariant in security_spec.md and firebase-blueprint.json
 * is explicitly enforced in the compiled Firestore security rules.
 */

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

function loadActiveRules(): string {
  const target = fs.existsSync(rulesPath) ? rulesPath : draftPath;
  return fs.readFileSync(target, 'utf8');
}

test('Firestore rules enforce rules_version 2 and default-deny global safety net', () => {
  const rules = loadActiveRules();
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;/);
});

test('Firestore rules enforce PII isolation and verified-email admin RBAC', () => {
  const rules = loadActiveRules();
  assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rules, /allow\s+get:\s*if\s+isValidId\(commissionId\)\s*&&\s*isAdmin\(\);/);
  assert.match(rules, /allow\s+list:\s*if\s+isAdmin\(\);/);
  assert.match(rules, /match\s+\/admins\/\{adminUid\}/);
  assert.match(rules, /allow\s+create,\s*update,\s*delete:\s*if\s+false;/);
});

test('Firestore rules block all Dirty Dozen payload violations (keys, bounds, enums, timestamps, immutability)', () => {
  const rules = loadActiveRules();
  // Shadow fields & exact key sets
  assert.match(rules, /data\.keys\(\)\.hasAll\(/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(/);
  // Initial status & empty adminNote on create
  assert.match(rules, /incoming\(\)\.status\s*==\s*'new'/);
  assert.match(rules, /incoming\(\)\.adminNote\s*==\s*''/);
  // Server timestamps
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt\s*==\s*request\.time/);
  // Array guarding & size bounds
  assert.match(rules, /data\.services\.size\(\)\s*<=\s*4/);
  assert.match(rules, /data\.services\.hasOnly\(/);
  assert.match(rules, /data\.brief\.size\(\)\s*<=\s*2000/);
  // Action-based update & immutable field preservation
  assert.match(rules, /isValidCommission\(incoming\(\)\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(\['status',\s*'adminNote',\s*'updatedAt'\]\)/);
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*existing\(\)\.createdAt/);
});

test('firebase-blueprint.json stays synchronized with Firestore rules collections and constraints', () => {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
  assert.ok(blueprint.entities.CommissionSlip);
  assert.ok(blueprint.entities.AdminUser);
  assert.ok(blueprint.firestore['/commissions/{commissionId}']);
  assert.ok(blueprint.firestore['/admins/{adminUid}']);
  assert.equal(blueprint.entities.CommissionSlip.properties.brief.maxLength, 2000);
  assert.equal(blueprint.entities.CommissionSlip.properties.name.maxLength, 120);
  assert.equal(blueprint.entities.CommissionSlip.properties.email.maxLength, 160);
});
