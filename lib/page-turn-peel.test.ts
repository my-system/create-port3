import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PEEL_CONFIG,
  applyPeelOverscroll,
  createInitialPeelState,
  isScrollAtBottom,
  syncPeelWithScroll,
  tickPeelRelaxation,
} from './page-turn-peel';

test('isScrollAtBottom detects document bottom and short viewport-fitting chapters accurately', () => {
  assert.equal(isScrollAtBottom(0, 2400, 900), false);
  assert.equal(isScrollAtBottom(1470, 2400, 900), false);
  assert.equal(isScrollAtBottom(1485, 2400, 900), true);
  assert.equal(isScrollAtBottom(1500, 2400, 900), true);
  // Short page fitting inside viewport
  assert.equal(isScrollAtBottom(0, 880, 900), true);
});

test('momentum guard prevents accidental page turn right after arriving at bottom', () => {
  let state = createInitialPeelState();

  // Reader arrives at bottom at t=1000ms
  state = syncPeelWithScroll(state, {
    atBottom: true,
    canTurnNext: true,
    nowMs: 1000,
  });
  assert.equal(state.phase, 'resting');
  assert.equal(state.progress, 0);

  // Residual trackpad momentum ticks (even crossing past restLockMs if continuous) are safely absorbed
  for (const t of [1100, 1240, 1380, 1500]) {
    const res = applyPeelOverscroll(state, {
      deltaY: 160,
      atBottom: true,
      canTurnNext: true,
      nowMs: t,
    });
    state = res.state;
    assert.equal(res.shouldTriggerTurn, false);
    assert.equal(state.phase, 'resting');
    assert.equal(state.progress, 0);
  }

  // Still inside inertiaQuietMs (1500 + 180 = 1680) -> stays resting
  state = tickPeelRelaxation(state, 1620, 0.016);
  assert.equal(state.phase, 'resting');

  // Once inertia settles past inertiaQuietMs, transitions calmly to 'ready' (still zero turn!)
  state = tickPeelRelaxation(state, 1700, 0.016);
  assert.equal(state.phase, 'ready');
  assert.equal(state.progress, 0);
});

test('deliberate continued scrolling charges corner peel progressively and clamps single giant flicks', () => {
  let state = createInitialPeelState();
  state = syncPeelWithScroll(state, {
    atBottom: true,
    canTurnNext: true,
    nowMs: 1000,
  });

  // After rest lock, a huge single wheel spike cannot insta-turn
  const firstSpike = applyPeelOverscroll(state, {
    deltaY: 900,
    atBottom: true,
    canTurnNext: true,
    nowMs: 1700,
  });
  state = firstSpike.state;
  assert.equal(firstSpike.shouldTriggerTurn, false);
  assert.equal(state.phase, 'peeling');
  assert.ok(
    state.progress > 0.2 && state.progress < 0.35,
    `Expected clamped progress, got ${state.progress}`
  );

  // Continued deliberate wheel pulls reach 100% and trigger exactly once
  let triggered = false;
  for (let i = 1; i <= 5; i++) {
    const res = applyPeelOverscroll(state, {
      deltaY: 110,
      atBottom: true,
      canTurnNext: true,
      nowMs: 1700 + i * 90,
    });
    state = res.state;
    if (res.shouldTriggerTurn) {
      triggered = true;
      break;
    }
  }
  assert.equal(triggered, true);
  assert.equal(state.phase, 'turning');
  assert.equal(state.progress, 1);

  // Subsequent ticks while already turning never double-fire
  const dup = applyPeelOverscroll(state, {
    deltaY: 120,
    atBottom: true,
    canTurnNext: true,
    nowMs: 2400,
  });
  assert.equal(dup.shouldTriggerTurn, false);
});

test('upward scroll immediately cancels peel and pausing relaxes the paper corner smoothly back flat', () => {
  let state = syncPeelWithScroll(createInitialPeelState(), {
    atBottom: true,
    canTurnNext: true,
    nowMs: 1000,
  });

  // Charge peel partially
  state = applyPeelOverscroll(state, {
    deltaY: 100,
    atBottom: true,
    canTurnNext: true,
    nowMs: 1700,
  }).state;
  state = applyPeelOverscroll(state, {
    deltaY: 100,
    atBottom: true,
    canTurnNext: true,
    nowMs: 1780,
  }).state;
  assert.equal(state.phase, 'peeling');
  assert.ok(state.progress > 0.5);

  // Scroll up slightly -> immediately cancels peel
  const cancelled = applyPeelOverscroll(state, {
    deltaY: -25,
    atBottom: true,
    canTurnNext: true,
    nowMs: 1850,
  });
  assert.equal(cancelled.shouldTriggerTurn, false);
  assert.equal(cancelled.state.phase, 'ready');
  assert.equal(cancelled.state.progress, 0);

  // Re-charge partially and then pause -> corner relaxes back to 0 smoothly
  state = applyPeelOverscroll(cancelled.state, {
    deltaY: 90,
    atBottom: true,
    canTurnNext: true,
    nowMs: 2000,
  }).state;
  assert.ok(state.progress > 0.2);

  // Still inside decayDelayMs -> holds steady
  const held = tickPeelRelaxation(state, 2150, 0.05, DEFAULT_PEEL_CONFIG);
  assert.equal(held.progress, state.progress);

  // Past decayDelayMs -> decays cleanly to 0 and returns to 'ready'
  let relaxed = held;
  for (let i = 0; i < 12; i++) {
    relaxed = tickPeelRelaxation(
      relaxed,
      2450 + i * 50,
      0.05,
      DEFAULT_PEEL_CONFIG
    );
  }
  assert.equal(relaxed.phase, 'ready');
  assert.equal(relaxed.progress, 0);
});

test('stays completely idle when on final chapter or not eligible to turn', () => {
  const res = applyPeelOverscroll(createInitialPeelState(), {
    deltaY: 200,
    atBottom: true,
    canTurnNext: false,
    nowMs: 5000,
  });
  assert.equal(res.shouldTriggerTurn, false);
  assert.equal(res.state.phase, 'idle');
  assert.equal(res.state.progress, 0);
});
