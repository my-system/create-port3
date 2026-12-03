import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOWCASE_SCENES,
  SHOWREEL_PREMIERE_DURATION_MS,
  TOTAL_SHOWCASE_DURATION_MS,
  advanceShowcaseTimeline,
  computeOverallShowcaseProgress,
  createInitialShowcaseState,
  evaluateShowcaseBeat,
  jumpShowcaseScene,
} from './showcase-director';

test('SHOWCASE_SCENES spans all 7 scenes including 10s showreel premiere and reversed closing book finale', () => {
  assert.equal(SHOWCASE_SCENES.length, 7);
  assert.equal(SHOWCASE_SCENES[0].id, 'intro-open');
  assert.equal(SHOWCASE_SCENES[1].id, 'intro-showreel');
  assert.equal(SHOWCASE_SCENES[1].durationMs, SHOWREEL_PREMIERE_DURATION_MS);
  assert.equal(SHOWREEL_PREMIERE_DURATION_MS, 10000);
  assert.equal(SHOWCASE_SCENES[2].chapterId, 'index');
  assert.equal(SHOWCASE_SCENES[3].chapterId, 'plates');
  assert.equal(SHOWCASE_SCENES[4].chapterId, 'practice');
  assert.equal(SHOWCASE_SCENES[5].chapterId, 'commission');
  assert.equal(SHOWCASE_SCENES[6].id, 'finale-close');
  assert.ok(TOTAL_SHOWCASE_DURATION_MS >= 45000);
});

test('advanceShowcaseTimeline respects speed multiplier, transitions all 7 scenes, and completes cleanly', () => {
  let state = createInitialShowcaseState(true, 1.5);
  assert.equal(state.status, 'playing');
  assert.equal(computeOverallShowcaseProgress(state), 0);

  let sceneTransitions = 0;
  let completedCount = 0;
  for (let i = 0; i < 800; i++) {
    const res = advanceShowcaseTimeline(state, 100);
    state = res.state;
    if (res.sceneChanged) sceneTransitions += 1;
    if (res.justCompleted) completedCount += 1;
    if (state.status === 'completed') break;
  }

  assert.equal(sceneTransitions, 6);
  assert.equal(completedCount, 1);
  assert.equal(state.status, 'completed');
  assert.equal(computeOverallShowcaseProgress(state), 1);
});

test('paused showcase does not advance and jumping scenes resets local elapsed time', () => {
  const paused = {
    ...createInitialShowcaseState(true, 1),
    status: 'paused' as const,
    sceneElapsedMs: 1200,
  };
  const step = advanceShowcaseTimeline(paused, 200);
  assert.equal(step.state.sceneElapsedMs, 1200);
  assert.equal(step.sceneChanged, false);

  const jumped = jumpShowcaseScene(paused, 3);
  assert.equal(jumped.sceneIndex, 3);
  assert.equal(jumped.sceneElapsedMs, 0);
});

test('evaluateShowcaseBeat choreographs intro auto-open, 10s showreel premiere, plate spreads, paper-corner peels, and reversed closing finale', () => {
  // Scene 01: intro rests briefly, then triggers book open
  const introStart = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 0,
    sceneElapsedMs: 200,
    speed: 1,
  });
  assert.equal(introStart.triggerIntroOpen, false);

  const introOpen = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 0,
    sceneElapsedMs: 1500,
    speed: 1,
  });
  assert.equal(introOpen.triggerIntroOpen, true);

  // Scene 02: 10s Showreel Premiere countdown
  const showreelStart = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 1,
    sceneElapsedMs: 150,
    speed: 1,
  });
  assert.equal(showreelStart.showShowreelPremiere, true);
  assert.equal(showreelStart.showreelRemainingSec, 10);

  const showreelMid = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 1,
    sceneElapsedMs: 5500,
    speed: 1,
  });
  assert.equal(showreelMid.showShowreelPremiere, true);
  assert.equal(showreelMid.showreelRemainingSec, 5);

  // Scene 03: CH. 01 Index builds paper-corner peel near end of scene
  const indexPeel = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 2,
    sceneElapsedMs: SHOWCASE_SCENES[2].durationMs * 0.92,
    speed: 1,
  });
  assert.equal(indexPeel.chapterId, 'index');
  assert.ok(indexPeel.peelProgress > 0.4);

  // Scene 04: CH. 02 opens Plate 01 then switches to Plate 02 inside 2-Page Book Spread
  const platesSpread1 = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 3,
    sceneElapsedMs: SHOWCASE_SCENES[3].durationMs * 0.32,
    speed: 1,
  });
  assert.equal(platesSpread1.activePlateIndex, 0);

  const platesSpread2 = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 3,
    sceneElapsedMs: SHOWCASE_SCENES[3].durationMs * 0.54,
    speed: 1,
  });
  assert.equal(platesSpread2.activePlateIndex, 1);

  const platesEndPeel = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 3,
    sceneElapsedMs: SHOWCASE_SCENES[3].durationMs * 0.96,
    speed: 1,
  });
  assert.equal(platesEndPeel.activePlateIndex, null);
  assert.ok(platesEndPeel.peelProgress > 0.5);

  // Scene 07: Reversed closing video hides cover copy while closing, then reveals copy once settled
  const closingInFlight = evaluateShowcaseBeat({
    status: 'playing',
    sceneIndex: 6,
    sceneElapsedMs: 1500,
    speed: 1,
  });
  assert.equal(closingInFlight.showClosingFinale, true);
  assert.equal(closingInFlight.closingCoverReady, false);

  const closingSettled = evaluateShowcaseBeat({
    status: 'completed',
    sceneIndex: 6,
    sceneElapsedMs: SHOWCASE_SCENES[6].durationMs,
    speed: 1,
  });
  assert.equal(closingSettled.showClosingFinale, true);
  assert.equal(closingSettled.closingCoverReady, true);
});
