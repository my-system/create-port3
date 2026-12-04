import type {
  BudgetBracket,
  ChapterId,
  CommissionServiceId,
} from './monograph-data';

/**
 * Pure deterministic logic for commission slip validation, reference ID generation,
 * chapter scroll resolution, and video transition timing thresholds.
 */

export const VIDEO_REVEAL_TIME_SECONDS = 4.15;
export const VIDEO_DISSOLVE_TIME_SECONDS = 5.4;

export interface CommissionSlipInput {
  name: string;
  email: string;
  services: CommissionServiceId[];
  budget: BudgetBracket | '';
  brief: string;
}

export interface CommissionSlipValidation {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'services' | 'budget' | 'brief', string>>;
}

export const COMMISSION_LIMITS = {
  nameMin: 2,
  nameMax: 120,
  emailMin: 5,
  emailMax: 160,
  briefMin: 10,
  briefMax: 2000,
  adminNoteMax: 1000,
  servicesMax: 4,
} as const;

export function validateCommissionSlip(
  input: CommissionSlipInput
): CommissionSlipValidation {
  const errors: CommissionSlipValidation['errors'] = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedBrief = input.brief.trim();

  if (trimmedName.length < COMMISSION_LIMITS.nameMin) {
    errors.name = 'Please enter your name or organization (minimum 2 characters).';
  } else if (trimmedName.length > COMMISSION_LIMITS.nameMax) {
    errors.name = `Maximum ${COMMISSION_LIMITS.nameMax} characters allowed.`;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    trimmedEmail.length < COMMISSION_LIMITS.emailMin ||
    trimmedEmail.length > COMMISSION_LIMITS.emailMax ||
    !emailRegex.test(trimmedEmail)
  ) {
    errors.email = 'Please provide a valid email address.';
  }

  if (input.services.length === 0 || input.services.length > COMMISSION_LIMITS.servicesMax) {
    errors.services = 'Select at least one service discipline.';
  }

  if (!input.budget) {
    errors.budget = 'Select an estimated budget bracket.';
  }

  if (trimmedBrief.length < COMMISSION_LIMITS.briefMin) {
    errors.brief = 'Share a concise project brief (minimum 10 characters).';
  } else if (trimmedBrief.length > COMMISSION_LIMITS.briefMax) {
    errors.brief = `Maximum ${COMMISSION_LIMITS.briefMax} characters allowed.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Generates a deterministic studio archival reference ID (e.g. MN-2026-4812).
 */
export function generateReferenceId(date: Date, seedText: string): string {
  const year = date.getFullYear();
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 9000;
  }
  const code = String(1000 + ((hash + date.getSeconds() * 13 + date.getMilliseconds()) % 9000)).slice(0, 4);
  return `MN-${year}-${code}`;
}

/**
 * Resolves the active book chapter from measured section top offsets relative to viewport.
 */
export function resolveActiveChapter(
  offsets: Array<{ id: ChapterId; top: number }>,
  thresholdPx = 180
): ChapterId {
  if (offsets.length === 0) return 'index';
  let active: ChapterId = offsets[0].id;
  for (const item of offsets) {
    if (item.top <= thresholdPx) {
      active = item.id;
    }
  }
  return active;
}

/**
 * Computes normalized vertical reading progress in [0, 1] for the brass navbar progress line.
 */
export function computeReadingProgress(
  scrollY: number,
  documentHeight: number,
  viewportHeight: number
): number {
  const scrollable = Math.max(0, documentHeight - viewportHeight);
  if (scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, scrollY / scrollable));
}

export interface ChapterMetric {
  id: ChapterId;
  /** Document Y offset where this chapter begins */
  top: number;
  /** Rendered height of this chapter section */
  height: number;
}

export interface ChapterProgressSegment {
  id: ChapterId;
  /** Normalized scroll depth within this chapter in [0, 1] */
  progress: number;
  status: 'read' | 'active' | 'upcoming';
}

export interface MonographScrollState {
  activeChapter: ChapterId;
  overallProgress: number;
  segments: ChapterProgressSegment[];
}

/**
 * Computes live scroll depth across all four chapters of the monograph.
 * Each chapter's span runs from its own start Y to the next chapter's start Y
 * (and to maxScroll for the final chapter), ensuring smooth 0 -> 1 progression
 * per chapter and clean 100% completion when reaching the end of the book.
 */
export function computeChapterProgress(
  chapters: ChapterMetric[],
  scrollY: number,
  documentHeight: number,
  viewportHeight: number,
  readingOffsetPx = 180
): MonographScrollState {
  const overallProgress = computeReadingProgress(
    scrollY,
    documentHeight,
    viewportHeight
  );

  if (chapters.length === 0) {
    return {
      activeChapter: 'index',
      overallProgress,
      segments: [],
    };
  }

  const maxScroll = Math.max(0, documentHeight - viewportHeight);
  const clampedScrollY = Math.max(0, Math.min(maxScroll, scrollY));
  const atBottom = maxScroll > 0 && clampedScrollY >= maxScroll - 2;

  // Activation scroll position for each chapter:
  // Chapter 0 activates at 0; chapter i > 0 activates when its top reaches readingOffsetPx.
  const activationScrolls = chapters.map((ch, idx) =>
    idx === 0 ? 0 : Math.max(0, Math.min(maxScroll, ch.top - readingOffsetPx))
  );

  // Enforce monotonic boundaries in case two chapters are very close
  for (let i = 1; i < activationScrolls.length; i++) {
    if (activationScrolls[i] < activationScrolls[i - 1]) {
      activationScrolls[i] = activationScrolls[i - 1];
    }
  }

  let activeIndex = 0;
  if (atBottom) {
    activeIndex = chapters.length - 1;
  } else {
    for (let i = 0; i < chapters.length; i++) {
      if (clampedScrollY >= activationScrolls[i]) {
        activeIndex = i;
      }
    }
  }

  const segments: ChapterProgressSegment[] = chapters.map((ch, idx) => {
    const startScroll = activationScrolls[idx];
    const endScroll =
      idx < chapters.length - 1
        ? activationScrolls[idx + 1]
        : maxScroll;

    let progress: number;
    if (atBottom) {
      progress = 1;
    } else if (clampedScrollY <= 0 && idx === 0) {
      progress = 0;
    } else if (idx < activeIndex) {
      progress = 1;
    } else if (idx > activeIndex) {
      progress = 0;
    } else {
      const span = endScroll - startScroll;
      progress =
        span <= 0
          ? 1
          : Math.max(0, Math.min(1, (clampedScrollY - startScroll) / span));
    }

    const status: ChapterProgressSegment['status'] =
      idx < activeIndex ? 'read' : idx === activeIndex ? 'active' : 'upcoming';

    return {
      id: ch.id,
      progress,
      status,
    };
  });

  return {
    activeChapter: chapters[activeIndex].id,
    overallProgress,
    segments,
  };
}

export interface ResolvedSectionTarget {
  chapterId: ChapterId;
  subAnchorId?: string;
}

/**
 * Maps any monograph section or sub-section anchor ID to its owning chapter.
 */
export function resolveSectionTarget(sectionId: string): ResolvedSectionTarget {
  switch (sectionId) {
    case 'act-index':
    case 'index':
      return { chapterId: 'index' };
    case 'act-plates':
    case 'plates':
      return { chapterId: 'plates' };
    case 'act-archive':
      return { chapterId: 'plates', subAnchorId: 'act-archive' };
    case 'act-practice':
    case 'practice':
      return { chapterId: 'practice' };
    case 'act-profile':
      return { chapterId: 'practice', subAnchorId: 'act-profile' };
    case 'act-commission':
    case 'commission':
      return { chapterId: 'commission' };
    default:
      return { chapterId: 'index' };
  }
}

/**
 * Selects the lightest preview video for fast catalog playback, prioritizing
 * `*-clip-short.mp4` or `*-demo-short.mp4` clips over full-length recordings.
 */
export function selectPreferredPreviewVideo<
  T extends { fileName: string; sizeMB?: number },
>(videos: readonly T[]): T | null {
  if (videos.length === 0) return null;
  const shortClip = videos.find((v) =>
    /(-clip-short|-demo-short)\.mp4$/i.test(v.fileName)
  );
  if (shortClip) return shortClip;
  return [...videos].sort(
    (a, b) => (a.sizeMB ?? Number.POSITIVE_INFINITY) - (b.sizeMB ?? Number.POSITIVE_INFINITY)
  )[0];
}

/**
 * Pure category filter for Flagship plates and Specialist archive entries.
 */
export function filterCatalogByCategory<T extends { category: string }>(
  items: readonly T[],
  category: string
): T[] {
  if (!category || category === 'all') return [...items];
  return items.filter((item) => item.category === category);
}

/**
 * Computes horizontal page-flip direction between two monograph chapters.
 * Returns 1 for forward turns (slide right-to-left) and -1 for backward turns (left-to-right).
 */
export function computeChapterFlipDirection(
  fromChapter: ChapterId,
  toChapter: ChapterId,
  chapterOrder: readonly ChapterId[]
): 1 | -1 {
  const fromIdx = chapterOrder.indexOf(fromChapter);
  const toIdx = chapterOrder.indexOf(toChapter);
  if (fromIdx === -1 || toIdx === -1) return 1;
  return toIdx >= fromIdx ? 1 : -1;
}

/**
 * Evaluates a touch gesture to determine whether a horizontal swipe should turn
 * to the next (+1) or previous (-1) monograph chapter without interfering with vertical scroll.
 */
export function resolveSwipeTurn(
  deltaX: number,
  deltaY: number,
  minDistancePx = 64
): 1 | -1 | 0 {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX < minDistancePx) return 0;
  if (absX < absY * 1.6) return 0;
  // Swiping left (negative deltaX) advances forward to the next chapter (+1)
  return deltaX < 0 ? 1 : -1;
}

/**
 * Computes four-chapter reading progress in paginated folio mode where one chapter
 * is active at a time and the reader scrolls vertically within longer chapters.
 */
export function computePaginatedBookProgress(
  activeChapter: ChapterId,
  chapterOrder: readonly ChapterId[],
  scrollY: number,
  documentHeight: number,
  viewportHeight: number
): MonographScrollState {
  if (chapterOrder.length === 0) {
    return {
      activeChapter: 'index',
      overallProgress: 0,
      segments: [],
    };
  }

  const activeIdx = Math.max(0, chapterOrder.indexOf(activeChapter));
  const scrollable = Math.max(0, documentHeight - viewportHeight);
  const hasVerticalScroll = scrollable > 16;

  let localProgress: number;
  if (!hasVerticalScroll) {
    localProgress = 1;
  } else {
    const rawRatio = Math.max(0, Math.min(1, scrollY / scrollable));
    // Chapter 01 starts cleanly at 0 at the top of the book; Chapters 02-04 show an
    // immediate entry fill (0.12) that progresses smoothly to 1.0 at the bottom of the chapter.
    localProgress = activeIdx === 0 ? rawRatio : 0.12 + 0.88 * rawRatio;
  }

  const segments: ChapterProgressSegment[] = chapterOrder.map((id, idx) => {
    if (idx < activeIdx) {
      return { id, progress: 1, status: 'read' };
    }
    if (idx > activeIdx) {
      return { id, progress: 0, status: 'upcoming' };
    }
    return { id, progress: localProgress, status: 'active' };
  });

  const overallProgress = Math.max(
    0,
    Math.min(1, (activeIdx + localProgress) / chapterOrder.length)
  );

  return {
    activeChapter: chapterOrder[activeIdx],
    overallProgress,
    segments,
  };
}

export interface ViewportPositionMetrics {
  pageNumber: number;
  totalPages: number;
  formattedPage: string;
  formattedTotal: string;
  progressRatio: number;
  percent: number;
  formattedPercent: string;
  chapterTicks: number[];
}

/**
 * Pure presentation math for the minimal viewport-edge monograph progress bar:
 * derives 1-indexed folio position, clamped normalized fill ratio, percentage label,
 * and evenly spaced chapter-boundary tick positions in (0, 1).
 */
export function computeViewportPositionMetrics(
  activeChapter: ChapterId,
  chapterOrder: readonly ChapterId[],
  overallProgress: number
): ViewportPositionMetrics {
  const totalPages = Math.max(1, chapterOrder.length);
  const rawIdx = chapterOrder.indexOf(activeChapter);
  const pageNumber = rawIdx >= 0 ? rawIdx + 1 : 1;
  const progressRatio = Number.isFinite(overallProgress)
    ? Math.max(0, Math.min(1, overallProgress))
    : 0;
  const percent = Math.round(progressRatio * 100);

  const chapterTicks: number[] = [];
  for (let i = 1; i < totalPages; i++) {
    chapterTicks.push(i / totalPages);
  }

  return {
    pageNumber,
    totalPages,
    formattedPage: String(pageNumber).padStart(2, '0'),
    formattedTotal: String(totalPages).padStart(2, '0'),
    progressRatio,
    percent,
    formattedPercent: `${String(percent).padStart(2, '0')}%`,
    chapterTicks,
  };
}

export interface TopReadingIndicatorState {
  overallRatio: number;
  percent: number;
  formattedPercent: string;
  activeChapterIndex: number;
  activeChapterProgress: number;
  leadingTipPercent: number;
  showLeadingTip: boolean;
  segments: ChapterProgressSegment[];
}

/**
 * Pure presentation model for the top-of-shell reading progress indicator.
 * Normalizes overall monograph scroll depth, guarantees segment alignment with chapter order,
 * and computes the exact horizontal leading-tip coordinate for the brass scroll marker.
 */
export function computeTopReadingIndicatorState(
  activeChapter: ChapterId,
  chapterOrder: readonly ChapterId[],
  overallProgress: number,
  segments: readonly ChapterProgressSegment[]
): TopReadingIndicatorState {
  const safeRatio = Number.isFinite(overallProgress)
    ? Math.max(0, Math.min(1, overallProgress))
    : 0;
  const activeIdx = Math.max(0, chapterOrder.indexOf(activeChapter));

  const resolvedSegments: ChapterProgressSegment[] = chapterOrder.map(
    (id, idx) => {
      const match = segments.find((seg) => seg.id === id);
      if (match) {
        return {
          id,
          progress: Number.isFinite(match.progress)
            ? Math.max(0, Math.min(1, match.progress))
            : 0,
          status: match.status,
        };
      }
      return {
        id,
        progress: idx < activeIdx ? 1 : 0,
        status:
          idx < activeIdx ? 'read' : idx === activeIdx ? 'active' : 'upcoming',
      };
    }
  );

  const activeSegment = resolvedSegments[activeIdx];
  const activeChapterProgress = activeSegment ? activeSegment.progress : 0;
  const percent = Math.round(safeRatio * 100);
  const leadingTipPercent = Number((safeRatio * 100).toFixed(2));

  return {
    overallRatio: safeRatio,
    percent,
    formattedPercent: `${String(percent).padStart(2, '0')}%`,
    activeChapterIndex: activeIdx,
    activeChapterProgress,
    leadingTipPercent,
    showLeadingTip: safeRatio > 0.005 && safeRatio < 0.998,
    segments: resolvedSegments,
  };
}

export type AmbientSoundscapePhase = 'idle' | 'playing' | 'ended' | 'muted';

export interface AmbientSoundscapeState {
  phase: AmbientSoundscapePhase;
  targetGain: number;
  fadeDurationSec: number;
}

export const AMBIENT_TARGET_GAIN = 0.11;
export const AMBIENT_END_THRESHOLD = 0.94;

/**
 * Pure lifecycle state machine for the Architect's Monograph ambient soundscape:
 * - 'muted': user toggled audio off (fast 0.65s fade-out)
 * - 'idle': book is closed / intro standby (1.4s fade-out on close)
 * - 'ended': reader reached the final colophon of CH. 04 (>= 94% reading progress -> 3.0s fade-out)
 * - 'playing': reader is inside the opened monograph (smooth 3.0s intro crossfade or 2.2s resume swell)
 */
export function resolveAmbientSoundscapeState(input: {
  soundEnabled: boolean;
  contentRevealed: boolean;
  introActive: boolean;
  activeChapter: ChapterId;
  readingProgress: number;
}): AmbientSoundscapeState {
  if (!input.soundEnabled) {
    return { phase: 'muted', targetGain: 0, fadeDurationSec: 0.65 };
  }
  if (!input.contentRevealed) {
    return { phase: 'idle', targetGain: 0, fadeDurationSec: 1.4 };
  }
  const clampedProgress = Number.isFinite(input.readingProgress)
    ? Math.max(0, Math.min(1, input.readingProgress))
    : 0;
  if (
    input.activeChapter === 'commission' &&
    clampedProgress >= AMBIENT_END_THRESHOLD
  ) {
    return { phase: 'ended', targetGain: 0, fadeDurationSec: 3.0 };
  }
  return {
    phase: 'playing',
    targetGain: AMBIENT_TARGET_GAIN,
    fadeDurationSec: input.introActive ? 3.0 : 2.2,
  };
}

export type MonographKeyAction =
  | { type: 'chapter'; target: ChapterId }
  | { type: 'toggle-margin-notes' }
  | { type: 'close-book' }
  | { type: 'none' };

/**
 * Pure keyboard navigation dispatcher for the opened monograph:
 * - ArrowRight / ArrowLeft flip forward and backward through the four chapters.
 * - 1-4 jump directly to Chapters 01-04.
 * - Escape returns to the main view (CH. 01 INDEX) from Chapters 02-04,
 *   or closes the book back to the Introduction when already on CH. 01 INDEX.
 * - M toggles Margin Notes.
 * Yields safely whenever a modal/drawer overlay owns keyboard focus.
 */
export function resolveMonographKeyAction(
  key: string,
  state: {
    activeChapter: ChapterId;
    chapterOrder: readonly ChapterId[];
    hasOpenOverlay: boolean;
  }
): MonographKeyAction {
  if (state.hasOpenOverlay) {
    return { type: 'none' };
  }

  const idx = state.chapterOrder.indexOf(state.activeChapter);

  if (key === '1' && state.chapterOrder[0]) {
    return { type: 'chapter', target: state.chapterOrder[0] };
  }
  if (key === '2' && state.chapterOrder[1]) {
    return { type: 'chapter', target: state.chapterOrder[1] };
  }
  if (key === '3' && state.chapterOrder[2]) {
    return { type: 'chapter', target: state.chapterOrder[2] };
  }
  if (key === '4' && state.chapterOrder[3]) {
    return { type: 'chapter', target: state.chapterOrder[3] };
  }
  if (key === 'ArrowRight') {
    if (idx >= 0 && idx < state.chapterOrder.length - 1) {
      return { type: 'chapter', target: state.chapterOrder[idx + 1] };
    }
    return { type: 'none' };
  }
  if (key === 'ArrowLeft') {
    if (idx > 0) {
      return { type: 'chapter', target: state.chapterOrder[idx - 1] };
    }
    return { type: 'none' };
  }
  if (key === 'Escape') {
    if (state.activeChapter !== 'index') {
      return { type: 'chapter', target: 'index' };
    }
    return { type: 'close-book' };
  }
  if (key === 'm' || key === 'M') {
    return { type: 'toggle-margin-notes' };
  }

  return { type: 'none' };
}

/**
 * Cycles safely between exhibition plates inside the 2-page spread modal.
 */
export function getAdjacentPlateIndex(
  currentIndex: number,
  total: number,
  direction: 'prev' | 'next'
): number {
  if (total <= 0) return 0;
  const delta = direction === 'next' ? 1 : -1;
  return (currentIndex + delta + total) % total;
}

/**
 * Evaluates intro video synchronization phase based on current playback seconds:
 * - opening (< 4.15s): book opens and camera descends toward cotton paper
 * - handoff (4.15s..5.4s): cotton paper fills frame; editorial UI draws directly on top
 * - dissolving (>= 5.4s): video visually dissolves onto pixel-matched static paper while piano finishes
 */
export function evaluateVideoRevealPhase(
  currentTimeSeconds: number,
  durationSeconds?: number
): 'opening' | 'handoff' | 'dissolving' {
  const effectiveDissolve =
    durationSeconds && Number.isFinite(durationSeconds) && durationSeconds > 0
      ? Math.min(VIDEO_DISSOLVE_TIME_SECONDS, Math.max(durationSeconds - 0.6, VIDEO_REVEAL_TIME_SECONDS))
      : VIDEO_DISSOLVE_TIME_SECONDS;

  if (currentTimeSeconds >= effectiveDissolve) {
    return 'dissolving';
  }
  if (currentTimeSeconds >= VIDEO_REVEAL_TIME_SECONDS) {
    return 'handoff';
  }
  return 'opening';
}

export interface ScrollGuideInput {
  scrollY: number;
  documentHeight: number;
  viewportHeight: number;
  contentRevealed: boolean;
  hasOpenOverlay: boolean;
  peelActive: boolean;
  longContentMultiplier?: number;
  minScrollablePx?: number;
  bottomHideThresholdPx?: number;
}

export interface ScrollGuideState {
  visible: boolean;
  isLongContent: boolean;
  localProgress: number;
  percent: number;
  formattedPercent: string;
  remainingPx: number;
  nextScrollTargetY: number;
}

/**
 * Pure visibility & scroll-step calculator for the subtle bottom-right monograph
 * scroll indicator. Appears exclusively on long scrollable chapters while vertical
 * content remains below the fold, and yields cleanly once near the bottom fold,
 * during corner-peel gestures, or while any modal/drawer/showcase overlay is active.
 */
export function computeScrollGuideState(
  input: ScrollGuideInput
): ScrollGuideState {
  const viewportHeight =
    Number.isFinite(input.viewportHeight) && input.viewportHeight > 0
      ? input.viewportHeight
      : 0;
  const documentHeight =
    Number.isFinite(input.documentHeight) && input.documentHeight > 0
      ? input.documentHeight
      : 0;
  const scrollable = Math.max(0, documentHeight - viewportHeight);
  const clampedScrollY = Math.max(
    0,
    Math.min(scrollable, Number.isFinite(input.scrollY) ? input.scrollY : 0)
  );

  const multiplier = input.longContentMultiplier ?? 1.35;
  const minScrollablePx = input.minScrollablePx ?? 260;
  const bottomHideThresholdPx = input.bottomHideThresholdPx ?? 140;

  const isLongContent =
    viewportHeight > 0 &&
    scrollable >= minScrollablePx &&
    documentHeight >= viewportHeight * multiplier;

  const localProgress = scrollable > 0 ? clampedScrollY / scrollable : 0;
  const percent = Math.round(localProgress * 100);
  const remainingPx = Math.max(0, Math.round(scrollable - clampedScrollY));

  const visible =
    input.contentRevealed &&
    !input.hasOpenOverlay &&
    !input.peelActive &&
    isLongContent &&
    remainingPx > bottomHideThresholdPx &&
    localProgress < 0.94;

  const stepPx = Math.max(220, Math.round(viewportHeight * 0.72));
  const nextScrollTargetY = Math.min(scrollable, Math.round(clampedScrollY + stepPx));

  return {
    visible,
    isLongContent,
    localProgress,
    percent,
    formattedPercent: `${String(percent).padStart(2, '0')}%`,
    remainingPx,
    nextScrollTargetY,
  };
}

