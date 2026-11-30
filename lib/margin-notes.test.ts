import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MARGIN_NOTES_CATALOG,
  computeMarginNoteLayout,
  type AnchorMeasurement,
} from './margin-notes';

test('MARGIN_NOTES_CATALOG covers all four monograph chapters across alternating outer margins', () => {
  const chapters = new Set(MARGIN_NOTES_CATALOG.map((n) => n.chapterId));
  assert.ok(chapters.has('index'));
  assert.ok(chapters.has('plates'));
  assert.ok(chapters.has('practice'));
  assert.ok(chapters.has('commission'));

  const leftCount = MARGIN_NOTES_CATALOG.filter((n) => n.side === 'left').length;
  const rightCount = MARGIN_NOTES_CATALOG.filter((n) => n.side === 'right').length;
  assert.ok(leftCount >= 2 && rightCount >= 2);
});

test('computeMarginNoteLayout prevents vertical collisions on the same rail and builds valid SVG paths', () => {
  const sampleAnchors: AnchorMeasurement[] = [
    { id: 'note-a', side: 'left', anchorY: 120, anchorLeft: 250, anchorRight: 1190 },
    { id: 'note-b', side: 'left', anchorY: 150, anchorLeft: 250, anchorRight: 1190 },
    { id: 'note-c', side: 'right', anchorY: 180, anchorLeft: 250, anchorRight: 1190 },
  ];

  const placed = computeMarginNoteLayout(sampleAnchors, {
    stageWidth: 1440,
    noteWidth: 176,
    edgeInset: 20,
    estimatedNoteHeight: 120,
    minVerticalGap: 24,
  });

  assert.equal(placed.length, 3);
  const a = placed.find((p) => p.id === 'note-a')!;
  const b = placed.find((p) => p.id === 'note-b')!;
  const c = placed.find((p) => p.id === 'note-c')!;

  // Vertical non-overlap invariant on left rail
  assert.ok(b.noteTop >= a.noteTop + 120 + 24);
  // Left note sits near left outer margin; right note sits near right outer margin
  assert.equal(a.noteLeft, 20);
  assert.equal(c.noteLeft, 1440 - 20 - 176);
  // Leader lines connect outward note edges inward toward content anchors
  assert.ok(a.targetX > a.startX);
  assert.ok(c.targetX < c.startX);
  assert.match(a.svgPath, /^M \d+ \d+ L /);
  assert.match(b.svgPath, /^M \d+ \d+ L \d+ \d+ L \d+ \d+ L \d+ \d+$/);
});
