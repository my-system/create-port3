'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { CHAPTERS, type ChapterId, type Locale } from '@/lib/monograph-data';
import { resolveSwipeTurn } from '@/lib/statistics';
import {
  applyPeelOverscroll,
  createInitialPeelState,
  isScrollAtBottom,
  syncPeelWithScroll,
  tickPeelRelaxation,
  type PeelState,
} from '@/lib/page-turn-peel';
import { PaperCornerPeel, PaperPeelFooterCue } from './PaperCornerPeel';
import { soundEngine } from '@/lib/sound-engine';

interface ChapterPageFlipProps {
  activeChapter: ChapterId;
  direction: 1 | -1;
  locale: Locale;
  peelEnabled: boolean;
  onSelectChapter: (chapterId: ChapterId) => void;
  children: React.ReactNode;
}

const BOOK_TURN_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Physical Cotton-Paper Monograph Page-Turn Stage:
 * - Renders a tactile 3D book-sheet page turn (hinged on the binding spine with
 *   casting gutter shadow, specular fold sheen, and unfolding cotton sheet reveal).
 * - Implements the deliberate Bottom-Overscroll Paper-Corner Peel mechanism:
 *   reaching the bottom never flips prematurely; a momentum rest guard lets the
 *   user read calmly, and only sustained deliberate downward scrolling past the
 *   bottom peels the physical paper corner (0% -> 100%) to turn the sheet.
 */
export function ChapterPageFlip({
  activeChapter,
  direction,
  locale,
  peelEnabled,
  onSelectChapter,
  children,
}: ChapterPageFlipProps) {
  const prefersReducedMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTouchYRef = useRef<number | null>(null);

  const [peelState, setPeelState] = useState<PeelState>(() =>
    createInitialPeelState()
  );
  const peelStateRef = useRef<PeelState>(peelState);

  const currentIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeChapter)
  );
  const prevChapter = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const nextChapter =
    currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;

  const folioNumber = String(currentIdx + 1).padStart(2, '0');
  const totalFolios = String(CHAPTERS.length).padStart(2, '0');

  const canTurnNext = Boolean(nextChapter) && peelEnabled;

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

  const triggerTurnNext = useCallback(() => {
    if (!nextChapter) return;
    soundEngine.playPaperRustle();
    onSelectChapter(nextChapter.id);
  }, [nextChapter, onSelectChapter]);

  // Reset peel cleanly whenever chapter changes or peel is disabled (e.g., modal open)
  useEffect(() => {
    const reset = createInitialPeelState();
    peelStateRef.current = reset;
    const timer = window.setTimeout(() => {
      setPeelState(reset);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeChapter, peelEnabled]);

  // Listen to scroll + wheel + touch pull-at-bottom to drive the deliberate corner peel
  useEffect(() => {
    if (!canTurnNext) return;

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
      // Ignore predominantly horizontal trackpad swipes
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3) return;

      const atBottom = checkAtBottom();
      const result = applyPeelOverscroll(peelStateRef.current, {
        deltaY: e.deltaY,
        atBottom,
        canTurnNext: true,
        nowMs: performance.now(),
      });
      updatePeelState(result.state);
      if (result.shouldTriggerTurn) {
        triggerTurnNext();
      }
    };

    const handleWindowTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      lastTouchYRef.current = t ? t.clientY : null;
    };

    const handleWindowTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || lastTouchYRef.current === null) return;
      const pullDeltaY = lastTouchYRef.current - t.clientY; // positive when dragging upward (scrolling down)
      lastTouchYRef.current = t.clientY;
      if (Math.abs(pullDeltaY) < 1.5) return;

      const atBottom = checkAtBottom();
      const result = applyPeelOverscroll(peelStateRef.current, {
        deltaY: pullDeltaY * 1.5,
        atBottom,
        canTurnNext: true,
        nowMs: performance.now(),
      });
      updatePeelState(result.state);
      if (result.shouldTriggerTurn) {
        triggerTurnNext();
      }
    };

    // Initial check after flip settles (covers short pages like CH. 01 Index)
    const settleTimer = window.setTimeout(handleScroll, 580);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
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
  }, [canTurnNext, activeChapter, updatePeelState, triggerTurnNext]);

  // Lightweight RAF timer ONLY while resting (waiting out momentum guard) or peeling (decay when paused)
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

  // Physical 3D Book-Sheet Page Turn Variants
  const variants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            x: dir > 0 ? '8%' : '-8%',
            rotateY: dir > 0 ? 14 : -14,
            scale: 0.982,
            opacity: 0,
            filter: 'brightness(0.95)',
          },
    center: {
      x: '0%',
      rotateY: 0,
      scale: 1,
      opacity: 1,
      filter: 'brightness(1)',
      transition: {
        duration: prefersReducedMotion ? 0.2 : 0.72,
        ease: BOOK_TURN_EASE,
      },
    },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0, transition: { duration: 0.16 } }
        : {
            x: dir > 0 ? '-14%' : '14%',
            rotateY: dir > 0 ? -46 : 46,
            skewY: dir > 0 ? -1.4 : 1.4,
            scale: 0.96,
            opacity: 0,
            filter: 'brightness(0.92)',
            transition: {
              duration: 0.58,
              ease: BOOK_TURN_EASE,
            },
          },
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const turn = resolveSwipeTurn(deltaX, deltaY);

    if (turn === 1 && nextChapter) {
      soundEngine.playPaperRustle();
      onSelectChapter(nextChapter.id);
    } else if (turn === -1 && prevChapter) {
      soundEngine.playPaperRustle();
      onSelectChapter(prevChapter.id);
    }
  };

  return (
    <>
      <div
        data-testid="chapter-flip-stage"
        data-active-chapter={activeChapter}
        data-flip-direction={direction > 0 ? 'forward' : 'backward'}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full overflow-x-clip"
        style={{ perspective: '2400px' }}
      >
      <AnimatePresence mode="popLayout" custom={direction} initial={false}>
        <motion.div
          key={activeChapter}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          style={{
            willChange: 'transform, opacity',
            transformOrigin: direction > 0 ? '0% 48%' : '100% 48%',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
          className="relative w-full"
        >
          {/* Physical Book-Page Shadow Veil & Specular Fold Sheen Sweeping Across the Cotton Paper */}
          {!prefersReducedMotion && (
            <>
              {/* Spine-hinge shadow lifting off the newly revealed page */}
              <motion.div
                aria-hidden="true"
                initial={{
                  opacity: 0.42,
                  x: direction > 0 ? '24%' : '-24%',
                }}
                animate={{
                  opacity: 0,
                  x: direction > 0 ? '-65%' : '65%',
                }}
                transition={{ duration: 0.72, ease: BOOK_TURN_EASE }}
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    direction > 0
                      ? 'linear-gradient(90deg, rgba(28,27,25,0.16) 0%, rgba(154,123,79,0.14) 12%, rgba(255,253,248,0.45) 22%, rgba(28,27,25,0.06) 36%, transparent 62%)'
                      : 'linear-gradient(270deg, rgba(28,27,25,0.16) 0%, rgba(154,123,79,0.14) 12%, rgba(255,253,248,0.45) 22%, rgba(28,27,25,0.06) 36%, transparent 62%)',
                }}
              />
              {/* Left/right binding crease darkening briefly as the sheet opens */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.28 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.65, ease: BOOK_TURN_EASE }}
                className={`pointer-events-none absolute inset-y-0 z-10 w-16 ${
                  direction > 0 ? 'left-0' : 'right-0'
                }`}
                style={{
                  background:
                    direction > 0
                      ? 'linear-gradient(90deg, rgba(28,27,25,0.15) 0%, transparent 100%)'
                      : 'linear-gradient(270deg, rgba(28,27,25,0.15) 0%, transparent 100%)',
                }}
              />
            </>
          )}

          {/* Active Chapter Folio Content */}
          {children}

          {/* Editorial Monograph Page-Turn Footer */}
          <nav
            data-testid="chapter-turn-footer"
            aria-label={
              locale === 'en'
                ? 'Turn monograph chapter pages'
                : 'Buka halaman bab monograf'
            }
            className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1B19]/[0.16] pt-7"
          >
            {/* Left: Previous Chapter */}
            <div className="min-w-[160px]">
              {prevChapter ? (
                <button
                  type="button"
                  data-testid="chapter-turn-prev"
                  onClick={() => {
                    soundEngine.playPaperRustle();
                    onSelectChapter(prevChapter.id);
                  }}
                  className="group inline-flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                >
                  <ArrowLeft
                    className="h-3.5 w-3.5 text-[#9A7B4F] transition-transform duration-200 group-hover:-translate-x-1"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                      {locale === 'en' ? 'PREVIOUS FOLIO' : 'BAB SEBELUMNYA'}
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

            {/* Center: Current Book Folio Signature */}
            <div className="hidden sm:flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#9A7B4F] tabular-nums">
              <span>FOLIO</span>
              <span className="font-semibold text-[#1C1B19]">{folioNumber}</span>
              <span className="opacity-40">/</span>
              <span>{totalFolios}</span>
            </div>

            {/* Right: Next Chapter (or Return to Index on CH. 04) */}
            <div className="min-w-[160px] text-right">
              {nextChapter ? (
                <button
                  type="button"
                  data-testid="chapter-turn-next"
                  onClick={() => {
                    soundEngine.playPaperRustle();
                    onSelectChapter(nextChapter.id);
                  }}
                  className="group inline-flex items-center justify-end gap-2.5 text-right cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                >
                  <div>
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                      {locale === 'en' ? 'TURN TO NEXT' : 'LANJUT KE BAB'}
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
                    onSelectChapter('index');
                  }}
                  className="group inline-flex items-center justify-end gap-2.5 text-right cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                >
                  <div>
                    <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#5C5852]">
                      {locale === 'en' ? 'END OF MONOGRAPH' : 'AKHIR MONOGRAF'}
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

          {/* Bottom Overscroll Paper-Corner Peel Tension Cue */}
          <div className="mb-14">
            <PaperPeelFooterCue
              phase={peelState.phase}
              progress={peelState.progress}
              nextChapter={nextChapter}
              locale={locale}
            />
          </div>
        </motion.div>
      </AnimatePresence>
      </div>

      {/* Physical 3D Bottom-Right Paper Corner Peel Overlay (anchored flush to viewport corner) */}
      <PaperCornerPeel
        phase={peelState.phase}
        progress={peelState.progress}
        nextChapter={nextChapter}
        locale={locale}
        onTurnNow={triggerTurnNext}
      />
    </>
  );
}
