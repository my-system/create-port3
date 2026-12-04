import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCommissionSlip,
  generateReferenceId,
  resolveActiveChapter,
  evaluateVideoRevealPhase,
  computeReadingProgress,
  computeChapterProgress,
  resolveSectionTarget,
  selectPreferredPreviewVideo,
  filterCatalogByCategory,
  computeChapterFlipDirection,
  resolveSwipeTurn,
  computePaginatedBookProgress,
  computeViewportPositionMetrics,
  computeTopReadingIndicatorState,
  resolveAmbientSoundscapeState,
  resolveMonographKeyAction,
  getAdjacentPlateIndex,
  computeScrollGuideState,
} from './statistics';

test('validateCommissionSlip rejects empty, invalid, or oversized inputs without bypassing validation', () => {
  const invalid = validateCommissionSlip({
    name: ' ',
    email: 'not-an-email',
    services: [],
    budget: '',
    brief: 'short',
  });

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.services);
  assert.ok(invalid.errors.budget);
  assert.ok(invalid.errors.brief);

  const oversized = validateCommissionSlip({
    name: 'A'.repeat(130),
    email: 'client@example.com',
    services: ['uiux-cro'],
    budget: '$7K – $15K',
    brief: 'B'.repeat(2050),
  });
  assert.equal(oversized.valid, false);
  assert.ok(oversized.errors.name);
  assert.ok(oversized.errors.brief);
});

test('validateCommissionSlip accepts complete studio commission inquiry', () => {
  const valid = validateCommissionSlip({
    name: 'Studio Nord Zurich',
    email: 'partner@studionord.ch',
    services: ['uiux-cro', 'bi-analytics'],
    budget: '$15K – $30K',
    brief: 'Redesigning our executive revenue attribution platform and D2C configurator.',
  });

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('generateReferenceId formats archival monograph reference consistently', () => {
  const ref = generateReferenceId(new Date('2026-06-15T10:20:30Z'), 'Studio Nord');
  assert.match(ref, /^MN-2026-\d{4}$/);
});

test('resolveActiveChapter tracks the last section crossed above the reading threshold', () => {
  const sample = [
    { id: 'index' as const, top: -640 },
    { id: 'plates' as const, top: -120 },
    { id: 'practice' as const, top: 140 },
    { id: 'commission' as const, top: 920 },
  ];
  assert.equal(resolveActiveChapter(sample, 180), 'practice');

  const topOfPage = [
    { id: 'index' as const, top: 56 },
    { id: 'plates' as const, top: 820 },
  ];
  assert.equal(resolveActiveChapter(topOfPage, 180), 'index');
});

test('evaluateVideoRevealPhase triggers handoff at 4.15s and dissolve at 5.4s', () => {
  assert.equal(evaluateVideoRevealPhase(2.1, 8.0), 'opening');
  assert.equal(evaluateVideoRevealPhase(4.15, 8.0), 'handoff');
  assert.equal(evaluateVideoRevealPhase(5.0, 8.0), 'handoff');
  assert.equal(evaluateVideoRevealPhase(5.4, 8.0), 'dissolving');
});

test('computeReadingProgress normalizes scroll depth safely within [0, 1]', () => {
  assert.equal(computeReadingProgress(0, 3000, 900), 0);
  assert.equal(computeReadingProgress(1050, 3000, 900), 0.5);
  assert.equal(computeReadingProgress(2500, 3000, 900), 1);
  assert.equal(computeReadingProgress(0, 800, 900), 0);
});

test('computeChapterProgress tracks four-chapter scroll depth from start to finish', () => {
  const chapters = [
    { id: 'index' as const, top: 56, height: 840 },
    { id: 'plates' as const, top: 900, height: 1200 },
    { id: 'practice' as const, top: 2100, height: 1000 },
    { id: 'commission' as const, top: 3100, height: 900 },
  ];

  // Top of book
  const atTop = computeChapterProgress(chapters, 0, 4000, 900, 180);
  assert.equal(atTop.activeChapter, 'index');
  assert.equal(atTop.overallProgress, 0);
  assert.deepEqual(
    atTop.segments.map((s) => ({ id: s.id, progress: s.progress, status: s.status })),
    [
      { id: 'index', progress: 0, status: 'active' },
      { id: 'plates', progress: 0, status: 'upcoming' },
      { id: 'practice', progress: 0, status: 'upcoming' },
      { id: 'commission', progress: 0, status: 'upcoming' },
    ]
  );

  // Mid Chapter 02 (Plates)
  const midPlates = computeChapterProgress(chapters, 1450, 4000, 900, 180);
  assert.equal(midPlates.activeChapter, 'plates');
  assert.equal(midPlates.segments[0].progress, 1);
  assert.equal(midPlates.segments[0].status, 'read');
  assert.equal(midPlates.segments[1].status, 'active');
  assert.ok(midPlates.segments[1].progress > 0.4 && midPlates.segments[1].progress < 0.7);
  assert.equal(midPlates.segments[2].progress, 0);
  assert.equal(midPlates.segments[3].progress, 0);

  // Bottom of book
  const atEnd = computeChapterProgress(chapters, 3100, 4000, 900, 180);
  assert.equal(atEnd.activeChapter, 'commission');
  assert.equal(atEnd.overallProgress, 1);
  assert.deepEqual(
    atEnd.segments.map((s) => s.progress),
    [1, 1, 1, 1]
  );
});

test('resolveSectionTarget and computeChapterFlipDirection handle all chapter routes and sub-anchors', () => {
  const order = ['index', 'plates', 'practice', 'commission'] as const;
  assert.deepEqual(resolveSectionTarget('act-plates'), { chapterId: 'plates' });
  assert.deepEqual(resolveSectionTarget('act-profile'), {
    chapterId: 'practice',
    subAnchorId: 'act-profile',
  });
  assert.deepEqual(resolveSectionTarget('act-archive'), {
    chapterId: 'plates',
    subAnchorId: 'act-archive',
  });
  assert.equal(computeChapterFlipDirection('index', 'plates', order), 1);
  assert.equal(computeChapterFlipDirection('commission', 'plates', order), -1);
  assert.equal(resolveSwipeTurn(-96, 14), 1);
  assert.equal(resolveSwipeTurn(110, -18), -1);
  assert.equal(resolveSwipeTurn(-40, 5), 0);
  assert.equal(resolveSwipeTurn(-90, 85), 0);
});

test('selectPreferredPreviewVideo prioritizes short clips and filterCatalogByCategory filters cleanly', () => {
  const chosen = selectPreferredPreviewVideo([
    { fileName: 'nusa-meridian-motion-showcase.mp4', sizeMB: 17.45 },
    { fileName: 'nusa-meridian-demo-short.mp4', sizeMB: 4.1 },
  ]);
  assert.equal(chosen?.fileName, 'nusa-meridian-demo-short.mp4');

  const chosenShort = selectPreferredPreviewVideo([
    { fileName: 'rebuildr-ai-60fps-full.mp4', sizeMB: 14.78 },
    { fileName: 'rebuildr-ai-clip-short.mp4', sizeMB: 1.5 },
  ]);
  assert.equal(chosenShort?.fileName, 'rebuildr-ai-clip-short.mp4');

  const sample = [
    { id: '1', category: 'Cinematic & Interactive Web' },
    { id: '2', category: 'Web App & System' },
    { id: '3', category: 'Cinematic & Interactive Web' },
  ];
  assert.equal(filterCatalogByCategory(sample, 'all').length, 3);
  assert.equal(
    filterCatalogByCategory(sample, 'Cinematic & Interactive Web').length,
    2
  );
  assert.equal(filterCatalogByCategory(sample, 'Web App & System').length, 1);
});

test('computePaginatedBookProgress combines chapter index with vertical scroll depth cleanly', () => {
  const order = ['index', 'plates', 'practice', 'commission'] as const;

  // Scrollable Chapter 02 at top -> Ch 01 read, Ch 02 entry fill, overall ~28%
  const ch2Top = computePaginatedBookProgress('plates', order, 0, 1800, 900);
  assert.equal(ch2Top.segments[0].status, 'read');
  assert.equal(ch2Top.segments[0].progress, 1);
  assert.equal(ch2Top.segments[1].status, 'active');
  assert.ok(ch2Top.segments[1].progress > 0.1 && ch2Top.segments[1].progress < 0.2);
  assert.equal(ch2Top.segments[2].progress, 0);
  assert.equal(ch2Top.segments[3].progress, 0);

  // Scrollable Chapter 04 at bottom -> 100% complete
  const ch4End = computePaginatedBookProgress('commission', order, 900, 1800, 900);
  assert.equal(ch4End.overallProgress, 1);
  assert.deepEqual(
    ch4End.segments.map((s) => s.progress),
    [1, 1, 1, 1]
  );
});

test('computeViewportPositionMetrics formats folio page numbers, clamps ratios, and computes chapter ticks', () => {
  const order = ['index', 'plates', 'practice', 'commission'] as const;

  const start = computeViewportPositionMetrics('index', order, -0.2);
  assert.equal(start.pageNumber, 1);
  assert.equal(start.totalPages, 4);
  assert.equal(start.formattedPage, '01');
  assert.equal(start.formattedTotal, '04');
  assert.equal(start.progressRatio, 0);
  assert.equal(start.formattedPercent, '00%');
  assert.deepEqual(start.chapterTicks, [0.25, 0.5, 0.75]);

  const mid = computeViewportPositionMetrics('practice', order, 0.624);
  assert.equal(mid.pageNumber, 3);
  assert.equal(mid.formattedPage, '03');
  assert.equal(mid.percent, 62);
  assert.equal(mid.formattedPercent, '62%');

  const end = computeViewportPositionMetrics('commission', order, 1.4);
  assert.equal(end.pageNumber, 4);
  assert.equal(end.progressRatio, 1);
  assert.equal(end.formattedPercent, '100%');
});

test('computeTopReadingIndicatorState derives top rail fill, chapter segments, and leading tip cleanly', () => {
  const order = ['index', 'plates', 'practice', 'commission'] as const;

  const atStart = computeTopReadingIndicatorState('index', order, 0, []);
  assert.equal(atStart.percent, 0);
  assert.equal(atStart.showLeadingTip, false);
  assert.equal(atStart.segments[0].status, 'active');

  const midPlates = computeTopReadingIndicatorState('plates', order, 0.375, [
    { id: 'index', progress: 1, status: 'read' },
    { id: 'plates', progress: 0.5, status: 'active' },
    { id: 'practice', progress: 0, status: 'upcoming' },
    { id: 'commission', progress: 0, status: 'upcoming' },
  ]);
  assert.equal(midPlates.percent, 38);
  assert.equal(midPlates.formattedPercent, '38%');
  assert.equal(midPlates.activeChapterIndex, 1);
  assert.equal(midPlates.activeChapterProgress, 0.5);
  assert.equal(midPlates.leadingTipPercent, 37.5);
  assert.equal(midPlates.showLeadingTip, true);

  const atEnd = computeTopReadingIndicatorState('commission', order, 1.25, [
    { id: 'index', progress: 1, status: 'read' },
    { id: 'plates', progress: 1, status: 'read' },
    { id: 'practice', progress: 1, status: 'read' },
    { id: 'commission', progress: 1, status: 'active' },
  ]);
  assert.equal(atEnd.overallRatio, 1);
  assert.equal(atEnd.formattedPercent, '100%');
  assert.equal(atEnd.showLeadingTip, false);
});

test('resolveAmbientSoundscapeState begins on monograph reveal, fades out at end/close, and respects mute', () => {
  const closed = resolveAmbientSoundscapeState({
    soundEnabled: true,
    contentRevealed: false,
    introActive: true,
    activeChapter: 'index',
    readingProgress: 0,
  });
  assert.equal(closed.phase, 'idle');
  assert.equal(closed.targetGain, 0);

  const opened = resolveAmbientSoundscapeState({
    soundEnabled: true,
    contentRevealed: true,
    introActive: false,
    activeChapter: 'index',
    readingProgress: 0.05,
  });
  assert.equal(opened.phase, 'playing');
  assert.ok(opened.targetGain > 0);

  const monographEnd = resolveAmbientSoundscapeState({
    soundEnabled: true,
    contentRevealed: true,
    introActive: false,
    activeChapter: 'commission',
    readingProgress: 0.97,
  });
  assert.equal(monographEnd.phase, 'ended');
  assert.equal(monographEnd.targetGain, 0);
  assert.ok(monographEnd.fadeDurationSec >= 2.5);

  const muted = resolveAmbientSoundscapeState({
    soundEnabled: false,
    contentRevealed: true,
    introActive: false,
    activeChapter: 'plates',
    readingProgress: 0.35,
  });
  assert.equal(muted.phase, 'muted');
  assert.equal(muted.targetGain, 0);
});

test('resolveMonographKeyAction handles arrow flipping, layered Escape return, and overlay priority', () => {
  const order = ['index', 'plates', 'practice', 'commission'] as const;

  assert.deepEqual(
    resolveMonographKeyAction('ArrowRight', {
      activeChapter: 'index',
      chapterOrder: order,
      hasOpenOverlay: false,
    }),
    { type: 'chapter', target: 'plates' }
  );

  assert.deepEqual(
    resolveMonographKeyAction('ArrowLeft', {
      activeChapter: 'practice',
      chapterOrder: order,
      hasOpenOverlay: false,
    }),
    { type: 'chapter', target: 'plates' }
  );

  // Boundaries do not wrap unexpectedly
  assert.deepEqual(
    resolveMonographKeyAction('ArrowLeft', {
      activeChapter: 'index',
      chapterOrder: order,
      hasOpenOverlay: false,
    }),
    { type: 'none' }
  );

  // Esc from inner chapter returns to main view (CH. 01 INDEX)
  assert.deepEqual(
    resolveMonographKeyAction('Escape', {
      activeChapter: 'commission',
      chapterOrder: order,
      hasOpenOverlay: false,
    }),
    { type: 'chapter', target: 'index' }
  );

  // Esc from main view (CH. 01 INDEX) returns to Introduction
  assert.deepEqual(
    resolveMonographKeyAction('Escape', {
      activeChapter: 'index',
      chapterOrder: order,
      hasOpenOverlay: false,
    }),
    { type: 'close-book' }
  );

  // Yields cleanly while any modal/drawer overlay is open
  assert.deepEqual(
    resolveMonographKeyAction('Escape', {
      activeChapter: 'index',
      chapterOrder: order,
      hasOpenOverlay: true,
    }),
    { type: 'none' }
  );
});

test('getAdjacentPlateIndex wraps cleanly across exhibition plates', () => {
  assert.equal(getAdjacentPlateIndex(0, 4, 'prev'), 3);
  assert.equal(getAdjacentPlateIndex(3, 4, 'next'), 0);
  assert.equal(getAdjacentPlateIndex(1, 4, 'next'), 2);
});

test('computeScrollGuideState shows only on long content and yields near bottom, peel, or overlays', () => {
  // Short viewport-fitting page stays quiet
  const shortPage = computeScrollGuideState({
    scrollY: 0,
    documentHeight: 1020,
    viewportHeight: 900,
    contentRevealed: true,
    hasOpenOverlay: false,
    peelActive: false,
  });
  assert.equal(shortPage.isLongContent, false);
  assert.equal(shortPage.visible, false);

  // Long chapter at top reveals guide with smooth downward step target
  const longTop = computeScrollGuideState({
    scrollY: 0,
    documentHeight: 3200,
    viewportHeight: 900,
    contentRevealed: true,
    hasOpenOverlay: false,
    peelActive: false,
  });
  assert.equal(longTop.isLongContent, true);
  assert.equal(longTop.visible, true);
  assert.equal(longTop.percent, 0);
  assert.equal(longTop.formattedPercent, '00%');
  assert.equal(longTop.nextScrollTargetY, 648);

  // Mid-chapter updates local progress accurately
  const longMid = computeScrollGuideState({
    scrollY: 1150,
    documentHeight: 3200,
    viewportHeight: 900,
    contentRevealed: true,
    hasOpenOverlay: false,
    peelActive: false,
  });
  assert.equal(longMid.visible, true);
  assert.equal(longMid.percent, 50);
  assert.equal(longMid.formattedPercent, '50%');
  assert.equal(longMid.nextScrollTargetY, 1798);

  // Near bottom yields gracefully before PaperCornerPeel
  const nearBottom = computeScrollGuideState({
    scrollY: 2200,
    documentHeight: 3200,
    viewportHeight: 900,
    contentRevealed: true,
    hasOpenOverlay: false,
    peelActive: false,
  });
  assert.equal(nearBottom.visible, false);

  // Yields while peel gesture, modal overlay, or closed intro is active
  assert.equal(
    computeScrollGuideState({
      scrollY: 400,
      documentHeight: 3200,
      viewportHeight: 900,
      contentRevealed: true,
      hasOpenOverlay: false,
      peelActive: true,
    }).visible,
    false
  );
  assert.equal(
    computeScrollGuideState({
      scrollY: 400,
      documentHeight: 3200,
      viewportHeight: 900,
      contentRevealed: true,
      hasOpenOverlay: true,
      peelActive: false,
    }).visible,
    false
  );
  assert.equal(
    computeScrollGuideState({
      scrollY: 0,
      documentHeight: 3200,
      viewportHeight: 900,
      contentRevealed: false,
      hasOpenOverlay: false,
      peelActive: false,
    }).visible,
    false
  );
});

