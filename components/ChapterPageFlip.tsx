'use client';

import React, { useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { CHAPTERS, type ChapterId, type Locale } from '@/lib/monograph-data';
import { resolveSwipeTurn } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface ChapterPageFlipProps {
  activeChapter: ChapterId;
  direction: 1 | -1;
  locale: Locale;
  onSelectChapter: (chapterId: ChapterId) => void;
  children: React.ReactNode;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Editorial Monograph Page-Flip Slide Stage:
 * Uses Framer Motion (motion/react) AnimatePresence with `mode="popLayout"` so outgoing
 * and incoming chapters glide simultaneously in a continuous horizontal editorial scroll
 * motion—zero blank pause between folios—paired with a subtle perspective page-turn fold,
 * a binding-spine shadow sweep, and horizontal touch-swipe chapter navigation.
 */
export function ChapterPageFlip({
  activeChapter,
  direction,
  locale,
  onSelectChapter,
  children,
}: ChapterPageFlipProps) {
  const prefersReducedMotion = useReducedMotion();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentIdx = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeChapter)
  );
  const prevChapter = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const nextChapter =
    currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;

  const folioNumber = String(currentIdx + 1).padStart(2, '0');
  const totalFolios = String(CHAPTERS.length).padStart(2, '0');

  const variants = {
    enter: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : {
            x: dir > 0 ? '22%' : '-22%',
            rotateY: dir > 0 ? 5.5 : -5.5,
            scale: 0.985,
            opacity: 0,
          },
    center: {
      x: '0%',
      rotateY: 0,
      scale: 1,
      opacity: 1,
      transition: {
        duration: prefersReducedMotion ? 0.2 : 0.56,
        ease: EDITORIAL_EASE,
      },
    },
    exit: (dir: 1 | -1) =>
      prefersReducedMotion
        ? { opacity: 0, transition: { duration: 0.16 } }
        : {
            x: dir > 0 ? '-18%' : '18%',
            rotateY: dir > 0 ? -4.5 : 4.5,
            scale: 0.985,
            opacity: 0,
            transition: {
              duration: 0.44,
              ease: EDITORIAL_EASE,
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
    <div
      data-testid="chapter-flip-stage"
      data-active-chapter={activeChapter}
      data-flip-direction={direction > 0 ? 'forward' : 'backward'}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-x-clip"
      style={{ perspective: '2000px' }}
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
            transformOrigin: direction > 0 ? '0% 42%' : '100% 42%',
          }}
          className="relative w-full"
        >
          {/* Binding-Spine Crease & Paper-Edge Shadow Sweep during simultaneous horizontal page-flip */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              initial={{
                opacity: 0.34,
                x: direction > 0 ? '28%' : '-28%',
              }}
              animate={{
                opacity: 0,
                x: direction > 0 ? '-38%' : '38%',
              }}
              transition={{ duration: 0.58, ease: EDITORIAL_EASE }}
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  direction > 0
                    ? 'linear-gradient(90deg, rgba(28,27,25,0.08) 0%, rgba(154,123,79,0.09) 14%, transparent 48%)'
                    : 'linear-gradient(270deg, rgba(28,27,25,0.08) 0%, rgba(154,123,79,0.09) 14%, transparent 48%)',
              }}
            />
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
            className="mt-6 mb-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1B19]/[0.16] pt-7"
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
                      {locale === 'en' ? 'RETURN TO CH. 01 · INDEX' : 'KEMBALI KE CH. 01 · INDEKS'}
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
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
