/**
 * Pure deterministic state machine for the "Scroll-Past-Bottom Paper Corner Peel"
 * automatic chapter-turn mechanism.
 *
 * Design guarantees:
 * 1. Reaching the bottom of a chapter NEVER flips the page immediately.
 * 2. An arrival & inertia guard (restLockMs + inertiaQuietMs) absorbs continuous
 *    trackpad/mouse-wheel momentum tails so fast scrolling to the bottom never
 *    accidentally nudges or turns the page.
 * 3. Single huge wheel spikes are clamped (maxSingleDeltaPx) so turning requires
 *    deliberate continued downward intent past the bottom fold.
 * 4. Any upward scroll cancels the peel immediately; pausing before 100% decays
 *    the peeled paper corner gracefully back flat.
 */

export type PeelPhase = 'idle' | 'resting' | 'ready' | 'peeling' | 'turning';

export interface PeelConfig {
  /** Distance from document bottom (px) considered "at bottom" */
  bottomThresholdPx: number;
  /** Minimum grace lock (ms) after hitting bottom before arming */
  restLockMs: number;
  /** Quiet gap (ms) required after inertial wheel events while resting before arming */
  inertiaQuietMs: number;
  /** Total deliberate downward overscroll (px) needed to complete the peel (0 -> 1) */
  peelThresholdPx: number;
  /** Maximum charge (px) any single wheel/touch event may contribute */
  maxSingleDeltaPx: number;
  /** Idle delay (ms) after last downward input before corner relaxes back flat */
  decayDelayMs: number;
  /** Relaxation speed (progress units per second) once decayDelayMs has elapsed */
  decayRatePerSec: number;
}

export const DEFAULT_PEEL_CONFIG: PeelConfig = {
  bottomThresholdPx: 20,
  restLockMs: 420,
  inertiaQuietMs: 180,
  peelThresholdPx: 320,
  maxSingleDeltaPx: 92,
  decayDelayMs: 320,
  decayRatePerSec: 1.45,
};

export interface PeelState {
  phase: PeelPhase;
  /** Normalized corner peel tension in [0, 1] */
  progress: number;
  /** Timestamp (ms) when reader first reached bottom */
  arrivedAtBottomMs: number | null;
  /** Timestamp (ms) of the last absorbed inertial wheel tick while resting */
  lastRestingWheelMs: number | null;
  /** Timestamp (ms) of the last deliberate downward overscroll input */
  lastPullMs: number | null;
}

export function createInitialPeelState(): PeelState {
  return {
    phase: 'idle',
    progress: 0,
    arrivedAtBottomMs: null,
    lastRestingWheelMs: null,
    lastPullMs: null,
  };
}

export function isScrollAtBottom(
  scrollY: number,
  documentHeight: number,
  viewportHeight: number,
  thresholdPx = DEFAULT_PEEL_CONFIG.bottomThresholdPx
): boolean {
  const maxScroll = Math.max(0, documentHeight - viewportHeight);
  if (maxScroll <= thresholdPx) {
    // Short chapter that already fits within the viewport is inherently at bottom
    return true;
  }
  return scrollY >= maxScroll - thresholdPx;
}

function isRestGuardCleared(
  state: PeelState,
  nowMs: number,
  config: PeelConfig
): boolean {
  if (state.arrivedAtBottomMs === null) return false;
  if (nowMs - state.arrivedAtBottomMs < config.restLockMs) return false;
  if (
    state.lastRestingWheelMs !== null &&
    nowMs - state.lastRestingWheelMs < config.inertiaQuietMs
  ) {
    return false;
  }
  return true;
}

export interface PeelScrollSyncInput {
  atBottom: boolean;
  canTurnNext: boolean;
  nowMs: number;
}

/**
 * Synchronizes peel state with current scroll position & chapter eligibility.
 */
export function syncPeelWithScroll(
  state: PeelState,
  input: PeelScrollSyncInput,
  config: PeelConfig = DEFAULT_PEEL_CONFIG
): PeelState {
  if (!input.canTurnNext || !input.atBottom) {
    if (state.phase === 'idle' && state.progress === 0) return state;
    return createInitialPeelState();
  }

  if (state.phase === 'turning') {
    return state;
  }

  if (state.arrivedAtBottomMs === null) {
    return {
      phase: 'resting',
      progress: 0,
      arrivedAtBottomMs: input.nowMs,
      lastRestingWheelMs: null,
      lastPullMs: null,
    };
  }

  if (state.phase === 'resting' && isRestGuardCleared(state, input.nowMs, config)) {
    return {
      ...state,
      phase: 'ready',
    };
  }

  return state;
}

export interface PeelOverscrollResult {
  state: PeelState;
  shouldTriggerTurn: boolean;
}

/**
 * Processes a downward or upward wheel/touch-pull delta while at the bottom of a chapter.
 */
export function applyPeelOverscroll(
  state: PeelState,
  input: {
    deltaY: number;
    atBottom: boolean;
    canTurnNext: boolean;
    nowMs: number;
  },
  config: PeelConfig = DEFAULT_PEEL_CONFIG
): PeelOverscrollResult {
  if (!input.canTurnNext || !input.atBottom) {
    return {
      state: createInitialPeelState(),
      shouldTriggerTurn: false,
    };
  }

  if (state.phase === 'turning') {
    return { state, shouldTriggerTurn: false };
  }

  // Upward scroll immediately cancels any active peel so user can read upward freely
  if (input.deltaY < -4) {
    return {
      state: {
        ...state,
        phase: isRestGuardCleared(state, input.nowMs, config)
          ? 'ready'
          : 'resting',
        progress: 0,
        lastPullMs: null,
      },
      shouldTriggerTurn: false,
    };
  }

  if (input.deltaY <= 0) {
    return { state, shouldTriggerTurn: false };
  }

  // Ensure arrival timestamp is recorded and evaluate rest/inertia guard
  const synced = syncPeelWithScroll(
    state,
    {
      atBottom: input.atBottom,
      canTurnNext: input.canTurnNext,
      nowMs: input.nowMs,
    },
    config
  );

  // Momentum & inertia guard: absorb continuous scroll momentum while resting at bottom
  if (synced.phase === 'resting') {
    return {
      state: {
        ...synced,
        lastRestingWheelMs: input.nowMs,
      },
      shouldTriggerTurn: false,
    };
  }

  // Clamp single event contribution so 1 fast flick cannot accidentally insta-flip
  const clampedDelta = Math.min(input.deltaY, config.maxSingleDeltaPx);
  const nextProgress = Math.min(
    1,
    synced.progress + clampedDelta / config.peelThresholdPx
  );

  if (nextProgress >= 1) {
    return {
      state: {
        phase: 'turning',
        progress: 1,
        arrivedAtBottomMs: synced.arrivedAtBottomMs,
        lastRestingWheelMs: synced.lastRestingWheelMs,
        lastPullMs: input.nowMs,
      },
      shouldTriggerTurn: true,
    };
  }

  return {
    state: {
      phase: 'peeling',
      progress: nextProgress,
      arrivedAtBottomMs: synced.arrivedAtBottomMs,
      lastRestingWheelMs: synced.lastRestingWheelMs,
      lastPullMs: input.nowMs,
    },
    shouldTriggerTurn: false,
  };
}

/**
 * Time-stepped relaxation update:
 * - Promotes 'resting' -> 'ready' once restLockMs + inertiaQuietMs have elapsed.
 * - Gracefully relaxes an incomplete 'peeling' corner back to 0 if the user stops pulling.
 */
export function tickPeelRelaxation(
  state: PeelState,
  nowMs: number,
  dtSec: number,
  config: PeelConfig = DEFAULT_PEEL_CONFIG
): PeelState {
  if (state.phase === 'idle' || state.phase === 'turning') {
    return state;
  }

  if (state.phase === 'resting' && isRestGuardCleared(state, nowMs, config)) {
    return {
      ...state,
      phase: 'ready',
    };
  }

  if (
    state.phase === 'peeling' &&
    state.lastPullMs !== null &&
    nowMs - state.lastPullMs >= config.decayDelayMs
  ) {
    const safeDt = Math.max(0, Math.min(0.12, dtSec));
    const nextProgress = Math.max(
      0,
      state.progress - config.decayRatePerSec * safeDt
    );
    if (nextProgress <= 0.005) {
      return {
        ...state,
        phase: 'ready',
        progress: 0,
        lastPullMs: null,
      };
    }
    return {
      ...state,
      progress: nextProgress,
    };
  }

  return state;
}
