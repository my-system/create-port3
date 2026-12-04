'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import {
  CHAPTERS,
  EXHIBITION_PLATES,
  MEDIA_ASSETS,
  type ChapterId,
  type ExhibitionPlate,
  type Locale,
} from '@/lib/monograph-data';
import {
  computeChapterFlipDirection,
  computePaginatedBookProgress,
  computeScrollGuideState,
  getAdjacentPlateIndex,
  resolveAmbientSoundscapeState,
  resolveMonographKeyAction,
  resolveSectionTarget,
  resolveSwipeTurn,
  type ChapterProgressSegment,
} from '@/lib/statistics';
import {
  applyPeelOverscroll,
  createInitialPeelState,
  isScrollAtBottom,
  syncPeelWithScroll,
  tickPeelRelaxation,
  type PeelState,
} from '@/lib/page-turn-peel';
import { soundEngine } from '@/lib/sound-engine';
import { FirebaseErrorBoundary } from './FirebaseErrorBoundary';
import { IntroMonograph } from './IntroMonograph';
import { RunningHeader } from './RunningHeader';
import { TopReadingProgress } from './TopReadingProgress';
import { ViewportProgressBar } from './ViewportProgressBar';
import { ScrollGuideIndicator } from './ScrollGuideIndicator';
import { MarginNotesOverlay } from './MarginNotesOverlay';
import { PaperCornerPeel, PaperPeelFooterCue } from './PaperCornerPeel';
import { ActHero } from './ActHero';
import { ActPlates } from './ActPlates';
import { ActPractice } from './ActPractice';
import { ActCommission } from './ActCommission';
import { PlateSpreadModal } from './PlateSpreadModal';
import { ShowreelModal } from './ShowreelModal';
import { CvPrintModal } from './CvPrintModal';
import { StudioLedgerDrawer } from './StudioLedgerDrawer';
import { ShowcaseDirectorOverlay } from './ShowcaseDirectorOverlay';
import {
  advanceShowcaseTimeline,
  createInitialShowcaseState,
  evaluateShowcaseBeat,
  jumpShowcaseScene,
  type ShowcaseTimelineState,
} from '@/lib/showcase-director';

interface MonographShellProps {
  initialAutostart?: boolean;
  initialShowcase?: boolean;
  initialLocale?: Locale;
}

const SOUND_STORAGE_KEY = 'yusuf_monograph_sound_v1';
const CHAPTER_ORDER: readonly ChapterId[] = CHAPTERS.map((ch) => ch.id);
const BOOK_OPEN_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MonographShell({
  initialAutostart = false,
  initialShowcase = false,
  initialLocale = 'en',
}: MonographShellProps) {
  const prefersReducedMotion = useReducedMotion();

  const [showIntro, setShowIntro] = useState<boolean>(
    initialShowcase ? true : !initialAutostart
  );
  const [contentRevealed, setContentRevealed] = useState<boolean>(
    initialShowcase ? false : initialAutostart
  );
  const [introRunKey, setIntroRunKey] = useState<number>(0);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('index');
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [scrollMetrics, setScrollMetrics] = useState<{
    scrollY: number;
    documentHeight: number;
    viewportHeight: number;
  }>({ scrollY: 0, documentHeight: 0, viewportHeight: 0 });
  const [chapterSegments, setChapterSegments] = useState<
    ChapterProgressSegment[]
  >(() =>
    CHAPTERS.map((ch, idx) => ({
      id: ch.id,
      progress: 0,
      status: idx === 0 ? 'active' : 'upcoming',
    }))
  );
  const [marginNotesOn, setMarginNotesOn] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [activePlate, setActivePlate] = useState<ExhibitionPlate | null>(null);
  const [showreelOpen, setShowreelOpen] = useState<boolean>(false);
  const [cvOpen, setCvOpen] = useState<boolean>(false);
  const [ledgerOpen, setLedgerOpen] = useState<boolean>(false);
  const [commissionPrefill, setCommissionPrefill] = useState<string | null>(
    null
  );

  // Deliberate bottom-overscroll Paper-Corner Peel state
  const [peelState, setPeelState] = useState<PeelState>(() =>
    createInitialPeelState()
  );
  const peelStateRef = useRef<PeelState>(peelState);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTouchYRef = useRef<number | null>(null);

  const monographStageRef = useRef<HTMLDivElement | null>(null);
  const pendingSubAnchorRef = useRef<string | null>(null);
  const turnLockUntilRef = useRef<number>(0);
  const activeChapterRef = useRef<ChapterId>(activeChapter);
  const activePlateRef = useRef<ExhibitionPlate | null>(activePlate);

  // Full End-to-End Monograph Showcase Animation Director state
  const [showcaseTimeline, setShowcaseTimeline] =
    useState<ShowcaseTimelineState>(() =>
      createInitialShowcaseState(initialShowcase, 1)
    );
  const showcaseTimelineRef = useRef<ShowcaseTimelineState>(showcaseTimeline);

  useEffect(() => {
    activeChapterRef.current = activeChapter;
  }, [activeChapter]);

  useEffect(() => {
    activePlateRef.current = activePlate;
  }, [activePlate]);

  const isShowcaseActive = showcaseTimeline.status !== 'idle';
  const showcaseBeat = isShowcaseActive
    ? evaluateShowcaseBeat(showcaseTimeline)
    : null;

  const currentIdx = Math.max(
    0,
    CHAPTERS.findIndex((ch) => ch.id === activeChapter)
  );
  const prevChapter = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const nextChapter =
    currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;
  const folioNumber = String(currentIdx + 1).padStart(2, '0');
  const totalFolios = String(CHAPTERS.length).padStart(2, '0');

  const hasOpenOverlay = Boolean(
    activePlate || showreelOpen || cvOpen || ledgerOpen
  );
  const canPeelNext =
    Boolean(nextChapter) &&
    contentRevealed &&
    !hasOpenOverlay &&
    !isShowcaseActive;

  const updatePeelState = useCallback((next: PeelState) => {
    const prev = peelStateRef.current;
    peelStateRef.current = next;
    if (
      prev.phase === next.phase &&
      Math.abs(prev.progress - next.progress) < 0.002 &&
      prev.arrivedAtBottomMs === next.arrivedAtBottomMs
    ) {
      return;
    }
    setPeelState(next);
  }, []);

  // Hydrate persisted sound preference asynchronously (SSR-safe); page refresh always starts at intro
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
        if (storedSound === '0') {
          soundEngine.setEnabled(false);
          setSoundEnabled(false);
        }
      } catch {
        // Ignore storage errors in sandboxed iframes
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Lock page scroll while closed book or opening video is in flight, unlock at 4.15s handoff
  useEffect(() => {
    if (!contentRevealed) {
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = '';
      };
    }
    document.documentElement.style.overflow = '';
    return undefined;
  }, [contentRevealed]);

  // Absorb residual wheel/trackpad momentum during the 720ms paper-opening turn so each new chapter lands cleanly at scrollY = 0
  useEffect(() => {
    if (!contentRevealed) return;

    const absorbPostTurnMomentum = (e: WheelEvent) => {
      if (performance.now() < turnLockUntilRef.current) {
        e.preventDefault();
      }
    };

    window.addEventListener('wheel', absorbPostTurnMomentum, {
      passive: false,
    });
    return () => {
      window.removeEventListener('wheel', absorbPostTurnMomentum);
    };
  }, [contentRevealed]);

  // Sync 4-chapter paginated book progress dynamically with chapter + vertical scroll depth
  useEffect(() => {
    if (!contentRevealed) return;

    let rafId: number | null = null;

    const measureScroll = () => {
      rafId = null;
      const scrollY = window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;
      const snapshot = computePaginatedBookProgress(
        activeChapter,
        CHAPTER_ORDER,
        scrollY,
        documentHeight,
        viewportHeight
      );

      setIsScrolled(scrollY > 24);
      setReadingProgress(snapshot.overallProgress);
      setChapterSegments(snapshot.segments);
      setScrollMetrics((prev) => {
        const nextY = Math.round(scrollY);
        const nextDocH = Math.round(documentHeight);
        const nextVpH = Math.round(viewportHeight);
        if (
          prev.scrollY === nextY &&
          prev.documentHeight === nextDocH &&
          prev.viewportHeight === nextVpH
        ) {
          return prev;
        }
        return {
          scrollY: nextY,
          documentHeight: nextDocH,
          viewportHeight: nextVpH,
        };
      });
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measureScroll);
    };

    scheduleMeasure();
    const postFlipTimer = window.setTimeout(scheduleMeasure, 520);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && monographStageRef.current) {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      resizeObserver.observe(monographStageRef.current);
    }

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.clearTimeout(postFlipTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [contentRevealed, activeChapter]);

  // Execute any pending sub-section scroll (e.g. TOC -> Archive or Profile) after paper-turn settles
  useEffect(() => {
    const targetAnchor = pendingSubAnchorRef.current;
    if (!targetAnchor) return;
    pendingSubAnchorRef.current = null;

    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetAnchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 340);

    return () => window.clearTimeout(timer);
  }, [activeChapter]);

  const handleSelectChapter = useCallback(
    (targetChapter: ChapterId, subAnchorId?: string) => {
      if (targetChapter === activeChapter) {
        if (subAnchorId) {
          const el = document.getElementById(subAnchorId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const nextDir = computeChapterFlipDirection(
        activeChapter,
        targetChapter,
        CHAPTER_ORDER
      );
      setFlipDirection(nextDir);
      pendingSubAnchorRef.current = subAnchorId ?? null;
      setActiveChapter(targetChapter);

      if (!subAnchorId) {
        turnLockUntilRef.current = performance.now() + 760;
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        });
      }
    },
    [activeChapter]
  );

  const handleTurnNextFromPeel = useCallback(() => {
    if (!nextChapter) return;
    soundEngine.playPaperRustle();
    handleSelectChapter(nextChapter.id);
  }, [nextChapter, handleSelectChapter]);

  // Reset corner peel cleanly whenever chapter changes or an overlay opens
  useEffect(() => {
    const reset = createInitialPeelState();
    peelStateRef.current = reset;
    const timer = window.setTimeout(() => {
      setPeelState(reset);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeChapter, canPeelNext]);

  // Seamless vertical scroll-past-bottom Paper-Corner Peel listener (with inertia rest guard)
  useEffect(() => {
    if (!canPeelNext) return;

    const checkAtBottom = () =>
      isScrollAtBottom(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight
      );

    const handleScroll = () => {
      const next = syncPeelWithScroll(peelStateRef.current, {
        atBottom: checkAtBottom(),
        canTurnNext: true,
        nowMs: performance.now(),
      });
      updatePeelState(next);
    };

    const handleWheel = (e: WheelEvent) => {
      if (performance.now() < turnLockUntilRef.current) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3) return;
      const result = applyPeelOverscroll(peelStateRef.current, {
        deltaY: e.deltaY,
        atBottom: checkAtBottom(),
        canTurnNext: true,
        nowMs: performance.now(),
      });
      updatePeelState(result.state);
      if (result.shouldTriggerTurn) {
        e.preventDefault();
        turnLockUntilRef.current = performance.now() + 760;
        handleTurnNextFromPeel();
      }
    };

    const handleWindowTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      lastTouchYRef.current = t ? t.clientY : null;
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || lastTouchYRef.current === null) return;
      const pullDeltaY = lastTouchYRef.current - t.clientY;
      lastTouchYRef.current = t.clientY;
      if (Math.abs(pullDeltaY) < 1.5) return;

      const result = applyPeelOverscroll(peelStateRef.current, {
        deltaY: pullDeltaY * 1.5,
        atBottom: checkAtBottom(),
        canTurnNext: true,
        nowMs: performance.now(),
      });
      updatePeelState(result.state);
      if (result.shouldTriggerTurn) {
        handleTurnNextFromPeel();
      }
    };

    const settleTimer = window.setTimeout(handleScroll, 580);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleWindowTouchStart, {
      passive: true,
    });
    window.addEventListener('touchmove', handleWindowTouchMove, {
      passive: true,
    });

    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleWindowTouchStart);
      window.removeEventListener('touchmove', handleWindowTouchMove);
    };
  }, [canPeelNext, activeChapter, updatePeelState, handleTurnNextFromPeel]);

  // Lightweight RAF relaxation timer active ONLY while resting or peeling
  useEffect(() => {
    if (peelState.phase !== 'resting' && peelState.phase !== 'peeling') {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dtSec = (now - lastTime) / 1000;
      lastTime = now;

      const next = tickPeelRelaxation(peelStateRef.current, now, dtSec);
      updatePeelState(next);

      if (next.phase === 'resting' || next.phase === 'peeling') {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [peelState.phase, updatePeelState]);

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const resolved = resolveSectionTarget(sectionId);
      handleSelectChapter(resolved.chapterId, resolved.subAnchorId);
    },
    [handleSelectChapter]
  );

  const handleJumpToAnchor = useCallback((anchorId: string) => {
    const target = monographStageRef.current?.querySelector<HTMLElement>(
      `[data-margin-anchor="${anchorId}"]`
    );
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const handleCloseBook = useCallback(() => {
    setActivePlate(null);
    setShowreelOpen(false);
    setCvOpen(false);
    setLedgerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setActiveChapter('index');
    setFlipDirection(1);
    setIsScrolled(false);
    setReadingProgress(0);
    setChapterSegments(
      CHAPTERS.map((ch, idx) => ({
        id: ch.id,
        progress: 0,
        status: idx === 0 ? 'active' : 'upcoming',
      }))
    );
    setContentRevealed(false);
    setShowIntro(true);
    setIntroRunKey((prev) => prev + 1);
  }, []);

  // Showcase Director controls: Launch / Replay / Pause / Scene Jump / Exit
  const handleStartShowcase = useCallback(() => {
    setActivePlate(null);
    setShowreelOpen(false);
    setCvOpen(false);
    setLedgerOpen(false);
    setMarginNotesOn(false);
    setActiveChapter('index');
    setFlipDirection(1);
    setIsScrolled(false);
    setReadingProgress(0);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setContentRevealed(false);
    setShowIntro(true);
    setIntroRunKey((prev) => prev + 1);
    const fresh = createInitialShowcaseState(
      true,
      showcaseTimelineRef.current.speed
    );
    showcaseTimelineRef.current = fresh;
    setShowcaseTimeline(fresh);
  }, []);

  const handleExitShowcase = useCallback(() => {
    const wasCompleted = showcaseTimelineRef.current.status === 'completed';
    const idle = createInitialShowcaseState(
      false,
      showcaseTimelineRef.current.speed
    );
    showcaseTimelineRef.current = idle;
    setShowcaseTimeline(idle);
    setActivePlate(null);
    setShowIntro(false);
    setContentRevealed(true);
    if (wasCompleted) {
      setActiveChapter('index');
      setFlipDirection(-1);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const handleToggleShowcasePause = useCallback(() => {
    const prev = showcaseTimelineRef.current;
    if (prev.status === 'idle' || prev.status === 'completed') return;
    const next: ShowcaseTimelineState = {
      ...prev,
      status: prev.status === 'playing' ? 'paused' : 'playing',
    };
    showcaseTimelineRef.current = next;
    setShowcaseTimeline(next);
  }, []);

  const handleJumpShowcaseScene = useCallback(
    (targetIdx: number) => {
      const next = jumpShowcaseScene(showcaseTimelineRef.current, targetIdx);
      showcaseTimelineRef.current = next;
      setShowcaseTimeline(next);

      const beat = evaluateShowcaseBeat(next);
      setActivePlate(null);
      if (beat.sceneId === 'intro-open') {
        setContentRevealed(false);
        setShowIntro(true);
        setIntroRunKey((prev) => prev + 1);
        setActiveChapter('index');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else if (beat.chapterId) {
        setShowIntro(false);
        setContentRevealed(true);
        handleSelectChapter(beat.chapterId);
      } else if (beat.showClosingFinale) {
        setShowIntro(false);
        setContentRevealed(true);
      }
    },
    [handleSelectChapter]
  );

  const handleToggleShowcaseSpeed = useCallback(() => {
    const prev = showcaseTimelineRef.current;
    const next: ShowcaseTimelineState = {
      ...prev,
      speed: prev.speed === 1 ? 1.5 : 1,
    };
    showcaseTimelineRef.current = next;
    setShowcaseTimeline(next);
  }, []);

  // Choreographed Showcase Director loop driving intro open -> chapters -> spreads -> paper peels -> book-closing finale
  useEffect(() => {
    if (showcaseTimeline.status !== 'playing') return;

    let rafId = 0;
    let lastNow = performance.now();
    let lastCommitNow = lastNow;

    const step = (now: number) => {
      const dtMs = now - lastNow;
      lastNow = now;

      const { state: nextState, sceneChanged, justCompleted } =
        advanceShowcaseTimeline(showcaseTimelineRef.current, dtMs);
      showcaseTimelineRef.current = nextState;

      const beat = evaluateShowcaseBeat(nextState);

      // Commit React UI updates immediately on scene/status changes or every ~65ms to avoid 60Hz root re-renders
      if (sceneChanged || justCompleted || now - lastCommitNow >= 65) {
        lastCommitNow = now;
        setShowcaseTimeline(nextState);
      }

      if (beat.chapterId) {
        if (sceneChanged) {
          setShowIntro(false);
          setContentRevealed(true);
        }
        if (beat.chapterId !== activeChapterRef.current) {
          soundEngine.playPaperRustle();
          handleSelectChapter(beat.chapterId);
        } else if (beat.activePlateIndex === null) {
          const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          );
          if (maxScroll > 20) {
            window.scrollTo({
              top: Math.round(beat.scrollRatio * maxScroll),
              behavior: 'instant' as ScrollBehavior,
            });
          }
        }
      }

      // Sync 2-Page Book Spread Modal during CH. 02 Selected Works
      const desiredPlate =
        beat.activePlateIndex !== null
          ? (EXHIBITION_PLATES[beat.activePlateIndex] ?? null)
          : null;
      if (desiredPlate?.id !== activePlateRef.current?.id) {
        if (desiredPlate) {
          soundEngine.playPaperRustle();
        }
        setActivePlate(desiredPlate);
      }

      if (justCompleted || (sceneChanged && beat.showClosingFinale)) {
        soundEngine.playPaperRustle();
      }

      if (nextState.status === 'playing') {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [showcaseTimeline.status, handleSelectChapter]);

  // Allow Escape to exit Showcase Mode cleanly from any scene (including intro & finale)
  useEffect(() => {
    if (!isShowcaseActive) return;
    const onShowcaseKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleExitShowcase();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleToggleShowcasePause();
      }
    };
    window.addEventListener('keydown', onShowcaseKeyDown);
    return () => window.removeEventListener('keydown', onShowcaseKeyDown);
  }, [isShowcaseActive, handleExitShowcase, handleToggleShowcasePause]);

  // Global Monograph Keyboard Shortcuts: ArrowLeft/ArrowRight & 1-4 flip chapters, Esc returns to Index/Intro, M toggles Margin Notes
  useEffect(() => {
    if (!contentRevealed || isShowcaseActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditingInput = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );

      if (isEditingInput) {
        if (e.key === 'Escape' && target) {
          target.blur();
        }
        return;
      }

      const action = resolveMonographKeyAction(e.key, {
        activeChapter,
        chapterOrder: CHAPTER_ORDER,
        hasOpenOverlay,
      });

      if (action.type === 'chapter') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
        }
        soundEngine.playPaperRustle();
        handleSelectChapter(action.target);
      } else if (action.type === 'close-book') {
        e.preventDefault();
        soundEngine.playPaperRustle();
        handleCloseBook();
      } else if (action.type === 'toggle-margin-notes') {
        soundEngine.playMechanicalClick();
        setMarginNotesOn((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    contentRevealed,
    isShowcaseActive,
    hasOpenOverlay,
    activeChapter,
    handleSelectChapter,
    handleCloseBook,
  ]);

  const ambientState = resolveAmbientSoundscapeState({
    soundEnabled,
    contentRevealed,
    introActive:
      showIntro ||
      showreelOpen ||
      Boolean(showcaseBeat?.showShowreelPremiere) ||
      Boolean(showcaseBeat?.showClosingFinale),
    activeChapter,
    readingProgress,
  });

  // Synchronize Architect's Monograph ambient soundscape with open/end/mute lifecycle
  useEffect(() => {
    soundEngine.syncAmbientState(
      ambientState.targetGain,
      ambientState.fadeDurationSec
    );
  }, [ambientState.phase, ambientState.targetGain, ambientState.fadeDurationSec]);

  useEffect(() => {
    return () => {
      soundEngine.stopAmbient(0.5);
    };
  }, []);

  // Ensure direct-entry sessions (?autostart=1) unlock Web Audio seamlessly on first user gesture
  useEffect(() => {
    if (ambientState.phase !== 'playing') return;

    const handleFirstGesture = () => {
      soundEngine.unlock();
      soundEngine.syncAmbientState(
        ambientState.targetGain,
        ambientState.fadeDurationSec
      );
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [ambientState.phase, ambientState.targetGain, ambientState.fadeDurationSec]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.unlock();
        soundEngine.playMechanicalClick();
      }
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleRevealContent = useCallback(() => {
    setContentRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setContentRevealed(true);
  }, []);

  const handleNavigatePlate = useCallback((direction: 'prev' | 'next') => {
    setActivePlate((current) => {
      if (!current) return null;
      const idx = EXHIBITION_PLATES.findIndex((p) => p.id === current.id);
      const nextIdx = getAdjacentPlateIndex(
        idx >= 0 ? idx : 0,
        EXHIBITION_PLATES.length,
        direction
      );
      return EXHIBITION_PLATES[nextIdx] ?? current;
    });
  }, []);

  const handleCommissionFromSpread = useCallback(
    (plateTitle: string) => {
      setCommissionPrefill(plateTitle);
      setActivePlate(null);
      window.setTimeout(() => {
        handleJumpToSection('act-commission');
      }, 120);
    },
    [handleJumpToSection]
  );

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const turn = resolveSwipeTurn(
      touch.clientX - start.x,
      touch.clientY - start.y
    );
    if (turn === 1 && nextChapter) {
      soundEngine.playPaperRustle();
      handleSelectChapter(nextChapter.id);
    } else if (turn === -1 && prevChapter) {
      soundEngine.playPaperRustle();
      handleSelectChapter(prevChapter.id);
    }
  };

  // Framer Motion 3D "Unique Paper Opening" Page-Turn Transition Variants
  const paperOpenVariants: Variants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            x: dir > 0 ? '7%' : '-7%',
            rotateY: dir > 0 ? 16 : -16,
            scale: 0.982,
            opacity: 0,
            filter: 'brightness(0.94)',
          },
    center: {
      x: '0%',
      rotateY: 0,
      scale: 1,
      opacity: 1,
      filter: 'brightness(1)',
      transition: {
        duration: prefersReducedMotion ? 0.2 : 0.74,
        ease: BOOK_OPEN_EASE,
      },
    },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0, transition: { duration: 0.16 } }
        : {
            x: dir > 0 ? '-14%' : '14%',
            rotateY: dir > 0 ? -50 : 50,
            skewY: dir > 0 ? -1.4 : 1.4,
            scale: 0.958,
            opacity: 0,
            filter: 'brightness(0.91)',
            transition: {
              duration: 0.58,
              ease: BOOK_OPEN_EASE,
            },
          },
  };

  const activePlateIndex = activePlate
    ? Math.max(
        0,
        EXHIBITION_PLATES.findIndex((p) => p.id === activePlate.id)
      )
    : 0;

  const effectiveMarginNotesOn = isShowcaseActive
    ? Boolean(showcaseBeat?.marginNotesHighlight)
    : marginNotesOn;

  const displayedPeelPhase =
    isShowcaseActive && showcaseBeat && showcaseBeat.peelProgress > 0.01
      ? ('peeling' as const)
      : peelState.phase;
  const displayedPeelProgress =
    isShowcaseActive && showcaseBeat && showcaseBeat.peelProgress > 0.01
      ? showcaseBeat.peelProgress
      : peelState.progress;

  const scrollGuideState = computeScrollGuideState({
    scrollY: scrollMetrics.scrollY,
    documentHeight: scrollMetrics.documentHeight,
    viewportHeight: scrollMetrics.viewportHeight,
    contentRevealed,
    hasOpenOverlay: hasOpenOverlay || isShowcaseActive,
    peelActive: displayedPeelPhase !== 'idle',
  });

  const handleScrollGuideStep = useCallback((targetY: number) => {
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  return (
    <FirebaseErrorBoundary>
      <div
        data-testid="monograph-root"
        data-intro={showIntro ? 'active' : 'complete'}
        data-revealed={contentRevealed ? 'true' : 'false'}
        data-showcase={showcaseTimeline.status}
        data-locale={locale}
        data-margin-notes={effectiveMarginNotesOn ? 'on' : 'off'}
        data-sound={soundEnabled ? 'on' : 'off'}
        data-ambient={ambientState.phase}
        className="relative min-h-screen w-full overflow-x-clip bg-[#F5F2EA] text-[#1C1B19]"
      >
        {/* Permanent Post-Video Cotton Paper Backdrop — pixel-matched object-cover crop with Video 2's final frame */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${MEDIA_ASSETS.paperBg})`,
          }}
        />
        <div
          aria-hidden="true"
          className="no-print cotton-paper-grain pointer-events-none fixed inset-0 z-0"
        />

        {/* Editorial Monograph Content sits at z-20 so typography draws DIRECTLY onto the live paper at 4.15s */}
        <motion.div
          initial={initialAutostart ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: contentRevealed ? 1 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`no-print relative z-20 flex min-h-screen flex-col ${
            contentRevealed ? '' : 'pointer-events-none select-none'
          }`}
        >
          {/* Flush-Top 4-Chapter Brass Reading Progress Indicator */}
          <TopReadingProgress
            visible={contentRevealed}
            activeChapter={activeChapter}
            readingProgress={readingProgress}
            chapterSegments={chapterSegments}
            locale={locale}
          />

          {/* Fixed Editorial Running Header */}
          <motion.div
            initial={
              initialAutostart ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }
            }
            animate={
              contentRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }
            }
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[3.5px] left-0 right-0 z-30"
          >
            <RunningHeader
              activeChapter={activeChapter}
              marginNotesOn={effectiveMarginNotesOn}
              locale={locale}
              scrolled={isScrolled}
              soundEnabled={soundEnabled}
              ambientPhase={ambientState.phase}
              readingProgress={readingProgress}
              chapterSegments={chapterSegments}
              onToggleMarginNotes={() => setMarginNotesOn((prev) => !prev)}
              onToggleLocale={() =>
                setLocale((prev) => (prev === 'en' ? 'id' : 'en'))
              }
              onToggleSound={handleToggleSound}
              onCloseBook={handleCloseBook}
              onJumpToSection={handleJumpToSection}
            />
          </motion.div>

          {/* Vertical Scrolling Monograph Folio Stage */}
          <div
            ref={monographStageRef}
            className="relative mx-auto w-full max-w-[1520px] flex-1 pt-[94px] lg:pt-[60px] pb-10"
          >
            {/* Context-Aware Outer-Margin Brass Annotations + SVG Leader Lines (Desktop xl+) */}
            <MarginNotesOverlay
              visible={effectiveMarginNotesOn && contentRevealed}
              locale={locale}
              activeChapter={activeChapter}
              stageRef={monographStageRef}
              onJumpToAnchor={handleJumpToAnchor}
            />

            <main className="mx-auto w-full max-w-[1380px] xl:max-w-[980px] 2xl:max-w-[1040px] px-4 sm:px-8 lg:px-12 xl:px-6">
              {/* 3D Perspective Stage for Framer Motion Unique Paper-Opening Page Turns */}
              <div
                data-testid="chapter-flip-stage"
                data-active-chapter={activeChapter}
                data-flip-direction={flipDirection > 0 ? 'forward' : 'backward'}
                onTouchStart={handleStageTouchStart}
                onTouchEnd={handleStageTouchEnd}
                className="relative w-full overflow-x-clip"
                style={{ perspective: '2400px' }}
              >
                <AnimatePresence
                  mode="popLayout"
                  custom={flipDirection}
                  initial={false}
                >
                  <motion.div
                    key={activeChapter}
                    custom={flipDirection}
                    variants={paperOpenVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    style={{
                      willChange: 'transform, opacity',
                      transformOrigin:
                        flipDirection > 0 ? '0% 48%' : '100% 48%',
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                    }}
                    className="relative w-full"
                  >
                    {/* Physical Paper-Opening Light Sheen & Binding-Spine Crease Shadow */}
                    {!prefersReducedMotion && (
                      <>
                        <motion.div
                          aria-hidden="true"
                          initial={{
                            opacity: 0.44,
                            x: flipDirection > 0 ? '26%' : '-26%',
                          }}
                          animate={{
                            opacity: 0,
                            x: flipDirection > 0 ? '-68%' : '68%',
                          }}
                          transition={{
                            duration: 0.74,
                            ease: BOOK_OPEN_EASE,
                          }}
                          className="pointer-events-none absolute inset-0 z-10"
                          style={{
                            background:
                              flipDirection > 0
                                ? 'linear-gradient(90deg, rgba(28,27,25,0.16) 0%, rgba(154,123,79,0.14) 12%, rgba(255,253,248,0.48) 22%, rgba(28,27,25,0.06) 36%, transparent 62%)'
                                : 'linear-gradient(270deg, rgba(28,27,25,0.16) 0%, rgba(154,123,79,0.14) 12%, rgba(255,253,248,0.48) 22%, rgba(28,27,25,0.06) 36%, transparent 62%)',
                          }}
                        />
                        <motion.div
                          aria-hidden="true"
                          initial={{ opacity: 0.3 }}
                          animate={{ opacity: 0 }}
                          transition={{
                            duration: 0.66,
                            ease: BOOK_OPEN_EASE,
                          }}
                          className={`pointer-events-none absolute inset-y-0 z-10 w-16 ${
                            flipDirection > 0 ? 'left-0' : 'right-0'
                          }`}
                          style={{
                            background:
                              flipDirection > 0
                                ? 'linear-gradient(90deg, rgba(28,27,25,0.16) 0%, transparent 100%)'
                                : 'linear-gradient(270deg, rgba(28,27,25,0.16) 0%, transparent 100%)',
                          }}
                        />
                      </>
                    )}

                    {/* Active Vertical-Scroll Chapter Content */}
                    {activeChapter === 'index' && (
                      <ActHero
                        locale={locale}
                        marginNotesOn={effectiveMarginNotesOn}
                        revealed={
                          contentRevealed &&
                          !Boolean(showcaseBeat?.showShowreelPremiere)
                        }
                        forcedHoveredIndex={
                          isShowcaseActive && showcaseBeat?.chapterId === 'index'
                            ? showcaseBeat.tocPreviewIndex
                            : null
                        }
                        onJumpToSection={handleJumpToSection}
                        onOpenShowreel={() => setShowreelOpen(true)}
                      />
                    )}

                    {activeChapter === 'plates' && (
                      <ActPlates
                        locale={locale}
                        marginNotesOn={effectiveMarginNotesOn}
                        onOpenPlate={setActivePlate}
                      />
                    )}

                    {activeChapter === 'practice' && (
                      <ActPractice
                        locale={locale}
                        marginNotesOn={effectiveMarginNotesOn}
                        onOpenCv={() => setCvOpen(true)}
                      />
                    )}

                    {activeChapter === 'commission' && (
                      <ActCommission
                        key={commissionPrefill ?? 'commission-default'}
                        locale={locale}
                        marginNotesOn={effectiveMarginNotesOn}
                        prefillProject={commissionPrefill}
                        onOpenLedger={() => setLedgerOpen(true)}
                      />
                    )}

                    {/* Editorial Monograph Folio Turn Footer */}
                    <nav
                      data-testid="chapter-turn-footer"
                      aria-label={
                        locale === 'en'
                          ? 'Turn monograph chapter pages'
                          : 'Buka halaman bab monograf'
                      }
                      className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1B19]/[0.16] pt-7"
                    >
                      <div className="min-w-[160px]">
                        {prevChapter ? (
                          <button
                            type="button"
                            data-testid="chapter-turn-prev"
                            onClick={() => {
                              soundEngine.playPaperRustle();
                              handleSelectChapter(prevChapter.id);
                            }}
                            className="group inline-flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                          >
                            <ArrowLeft
                              className="h-3.5 w-3.5 text-[#9A7B4F] transition-transform duration-200 group-hover:-translate-x-1"
                              aria-hidden="true"
                            />
                            <div>
                              <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                                {locale === 'en'
                                  ? 'PREVIOUS FOLIO'
                                  : 'BAB SEBELUMNYA'}
                              </span>
                              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                                {prevChapter.code} · {prevChapter.label[locale]}
                              </span>
                            </div>
                          </button>
                        ) : (
                          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5852]/80">
                            {locale === 'en'
                              ? '← / → FLIP CHAPTERS · ESC INTRO'
                              : '← / → BUKA BAB · ESC INTRO'}
                          </div>
                        )}
                      </div>

                      <div className="hidden sm:flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9A7B4F] tabular-nums">
                        <span>FOLIO</span>
                        <span className="font-semibold text-[#1C1B19]">
                          {folioNumber}
                        </span>
                        <span className="opacity-40">/</span>
                        <span>{totalFolios}</span>
                      </div>

                      <div className="min-w-[160px] text-right">
                        {nextChapter ? (
                          <button
                            type="button"
                            data-testid="chapter-turn-next"
                            onClick={() => {
                              soundEngine.playPaperRustle();
                              handleSelectChapter(nextChapter.id);
                            }}
                            className="group inline-flex items-center justify-end gap-2.5 text-right cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                          >
                            <div>
                              <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                                {locale === 'en'
                                  ? 'TURN TO NEXT'
                                  : 'LANJUT KE BAB'}
                              </span>
                              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                                {nextChapter.code} · {nextChapter.label[locale]}
                              </span>
                            </div>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#9A7B4F] transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <button
                            type="button"
                            data-testid="chapter-turn-restart"
                            onClick={() => {
                              soundEngine.playPaperRustle();
                              handleSelectChapter('index');
                            }}
                            className="group inline-flex items-center justify-end gap-2.5 text-right cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                          >
                            <div>
                              <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                                {locale === 'en'
                                  ? 'END OF MONOGRAPH'
                                  : 'AKHIR MONOGRAF'}
                              </span>
                              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                                {locale === 'en'
                                  ? 'RETURN TO CH. 01 · INDEX'
                                  : 'KEMBALI KE CH. 01 · INDEKS'}
                              </span>
                            </div>
                            <RotateCcw
                              className="h-3.5 w-3.5 text-[#9A7B4F] transition-transform duration-300 group-hover:-rotate-90"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>
                    </nav>

                    {/* Deliberate Bottom-Overscroll Paper-Corner Peel Tension Cue */}
                    <div className="mb-14">
                      <PaperPeelFooterCue
                        phase={displayedPeelPhase}
                        progress={displayedPeelProgress}
                        nextChapter={nextChapter}
                        locale={locale}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>
          </div>

          {/* Subtle Animated Bottom-Right Scroll Guide for Long Monograph Chapters */}
          <ScrollGuideIndicator
            state={scrollGuideState}
            locale={locale}
            onScrollStep={handleScrollGuideStep}
          />

          {/* Physical 3D Viewport Bottom-Right Paper Corner Peel Overlay (outside perspective wrapper) */}
          <PaperCornerPeel
            phase={displayedPeelPhase}
            progress={displayedPeelProgress}
            nextChapter={nextChapter}
            locale={locale}
            onTurnNow={handleTurnNextFromPeel}
          />

          {/* Subtle Bottom Viewport Folio Position Rail */}
          <ViewportProgressBar
            visible={contentRevealed}
            activeChapter={activeChapter}
            readingProgress={readingProgress}
            locale={locale}
            showcaseActive={isShowcaseActive}
            onSelectChapter={handleSelectChapter}
            onStartShowcase={handleStartShowcase}
          />
        </motion.div>

        {/* 2-Page Book Spread Modal for Selected Exhibition Plates */}
        <PlateSpreadModal
          plate={activePlate}
          plateIndex={activePlateIndex}
          totalPlates={EXHIBITION_PLATES.length}
          locale={locale}
          onClose={() => setActivePlate(null)}
          onNavigatePlate={handleNavigatePlate}
          onCommissionSimilar={handleCommissionFromSpread}
        />

        {/* 30s Editorial Showreel & Profile Intro Modal (also powers 10s Showcase Premiere after book opens) */}
        <ShowreelModal
          open={showreelOpen || Boolean(showcaseBeat?.showShowreelPremiere)}
          locale={locale}
          showcasePremiere={Boolean(showcaseBeat?.showShowreelPremiere)}
          showcaseRemainingSec={showcaseBeat?.showreelRemainingSec ?? 0}
          soundEnabled={soundEnabled}
          paused={showcaseTimeline.status === 'paused'}
          onClose={() => {
            if (showcaseBeat?.showShowreelPremiere) {
              handleJumpShowcaseScene(showcaseTimeline.sceneIndex + 1);
            } else {
              setShowreelOpen(false);
            }
          }}
        />

        {/* Print-Ready Editorial Monograph CV Modal (A4 Print-to-PDF) */}
        <CvPrintModal
          open={cvOpen}
          locale={locale}
          onClose={() => setCvOpen(false)}
        />

        {/* Private Firestore Studio Commission Ledger Drawer */}
        <StudioLedgerDrawer
          open={ledgerOpen}
          locale={locale}
          onClose={() => setLedgerOpen(false)}
        />

        {/* Clean Closed-Book Intro & Seamless Paper-Level Video Handoff */}
        {showIntro && (
          <IntroMonograph
            key={introRunKey}
            soundEnabled={soundEnabled}
            locale={locale}
            autoOpenTrigger={Boolean(showcaseBeat?.triggerIntroOpen)}
            onStartShowcase={handleStartShowcase}
            onRevealContent={handleRevealContent}
            onComplete={handleIntroComplete}
          />
        )}

        {/* End-to-End Monograph Showcase Director Controls & Reversed Book-Closing Cinema Finale */}
        <ShowcaseDirectorOverlay
          timeline={showcaseTimeline}
          showClosingFinale={Boolean(showcaseBeat?.showClosingFinale)}
          closingCoverReady={Boolean(showcaseBeat?.closingCoverReady)}
          soundEnabled={soundEnabled}
          locale={locale}
          onTogglePause={handleToggleShowcasePause}
          onPrevScene={() =>
            handleJumpShowcaseScene(showcaseTimeline.sceneIndex - 1)
          }
          onNextScene={() =>
            handleJumpShowcaseScene(showcaseTimeline.sceneIndex + 1)
          }
          onJumpScene={handleJumpShowcaseScene}
          onToggleSpeed={handleToggleShowcaseSpeed}
          onReplay={handleStartShowcase}
          onExit={handleExitShowcase}
        />
      </div>
    </FirebaseErrorBoundary>
  );
}
