'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ChapterMeta, Locale } from '@/lib/monograph-data';
import type { PeelPhase } from '@/lib/page-turn-peel';
import { soundEngine } from '@/lib/sound-engine';

interface PaperCornerPeelProps {
  phase: PeelPhase;
  progress: number;
  nextChapter: ChapterMeta | null;
  locale: Locale;
  onTurnNow: () => void;
}

/**
 * Tactile viewport bottom-right 3D paper-corner curl overlay.
 * Anchored flush to the viewport's lower-right corner (outside any perspective
 * transform parent) so it never overlaps center monograph content.
 * Rests calmly while reading, wakes gently as a subtle cotton-paper dog-ear once
 * past the momentum guard, and peels diagonally upward as the reader deliberately
 * scrolls past the bottom fold—revealing the next chapter sheet underneath.
 */
export function PaperCornerPeel({
  phase,
  progress,
  nextChapter,
  locale,
  onTurnNow,
}: PaperCornerPeelProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const isVisible =
    Boolean(nextChapter) &&
    (phase === 'ready' || phase === 'peeling' || phase === 'turning');

  // Delicate 42px folded corner ear when 'ready', expanding smoothly up to 248px as user peels
  const cornerSize = Math.round(42 + Math.pow(clamped, 0.88) * 206);
  const percent = Math.round(clamped * 100);
  const showUnderneathLabel = clamped >= 0.28;

  return (
    <AnimatePresence>
      {isVisible && nextChapter && (
        <motion.div
          key={`corner-peel-${nextChapter.id}`}
          data-testid="paper-corner-peel"
          data-peel-phase={phase}
          data-peel-progress={clamped.toFixed(2)}
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.78 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="no-print fixed bottom-[29px] right-0 z-30 select-none"
          style={{
            width: `${cornerSize}px`,
            height: `${cornerSize}px`,
            transformOrigin: '100% 100%',
            transition:
              phase === 'peeling'
                ? 'width 85ms linear, height 85ms linear'
                : 'width 260ms cubic-bezier(0.22,1,0.36,1), height 260ms cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playPaperRustle();
              onTurnNow();
            }}
            aria-label={
              locale === 'en'
                ? `Peel corner to open ${nextChapter.code} ${nextChapter.label.en}`
                : `Buka sudut kertas ke ${nextChapter.code} ${nextChapter.label.id}`
            }
            className="group relative block h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
          >
            {/* Layer 1: Revealed Next Cotton-Paper Sheet Underneath the Lifted Corner */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                clipPath: 'polygon(100% 0%, 100% 100%, 0% 100%)',
                background:
                  'linear-gradient(135deg, #E2DACB 0%, #EFEAE0 44%, #F8F5EE 100%)',
              }}
            >
              {/* Soft cast shadow projected by the lifted paper back onto the next sheet */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(28,27,25,0.28) 0%, rgba(28,27,25,0.10) 32%, transparent 62%)',
                }}
              />

              {/* Next Chapter Folio Preview Peeking Out Underneath */}
              <div
                className="absolute bottom-3.5 right-4 text-right transition-opacity duration-150"
                style={{
                  opacity: showUnderneathLabel
                    ? Math.min(1, (clamped - 0.24) / 0.34)
                    : 0,
                }}
              >
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                  {nextChapter.code}
                </span>
                <span className="mt-0.5 block font-serif italic text-[16px] leading-tight text-[#1C1B19]">
                  {nextChapter.label[locale]}
                </span>
                <span className="mt-1 block font-mono text-[9.5px] tabular-nums tracking-[0.14em] text-[#5C5852]">
                  {percent}%
                </span>
              </div>
            </div>

            {/* Layer 2: Curled Back-Flap of Current Cotton Paper Sheet (No Boxy Outer Border) */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                filter:
                  'drop-shadow(-6px -6px 14px rgba(28, 27, 25, 0.17)) drop-shadow(-1px -1px 3px rgba(28, 27, 25, 0.12))',
              }}
            >
              <div
                className="h-full w-full"
                style={{
                  clipPath: 'polygon(0% 100%, 100% 0%, 6% 6%)',
                  background:
                    'linear-gradient(135deg, #E5DDD0 0%, #FAF7F0 42%, #F3EDE0 68%, #D6CCB6 92%, #C4B79E 100%)',
                }}
              />
              {/* Crisp Specular Fold Highlight along the Diagonal Crease */}
              <div
                className="absolute inset-0"
                style={{
                  clipPath: 'polygon(0% 100%, 100% 0%, 6% 6%)',
                  background:
                    'linear-gradient(135deg, transparent 44%, rgba(154,123,79,0.22) 48.8%, rgba(255,253,248,0.88) 50%, rgba(28,27,25,0.08) 51.8%, transparent 56%)',
                }}
              />
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface PaperPeelFooterCueProps {
  phase: PeelPhase;
  progress: number;
  nextChapter: ChapterMeta | null;
  locale: Locale;
}

/**
 * Quiet inline architectural fold cue beneath the chapter footer.
 * Explains the deliberate scroll-to-peel gesture without rushing the reader.
 */
export function PaperPeelFooterCue({
  phase,
  progress,
  nextChapter,
  locale,
}: PaperPeelFooterCueProps) {
  if (!nextChapter) return null;

  const clamped = Math.max(0, Math.min(1, progress));
  const percent = Math.round(clamped * 100);
  const isPeeling = phase === 'peeling' || phase === 'turning';

  const statusText =
    phase === 'resting'
      ? locale === 'en'
        ? `End of folio — read freely. Scroll down again in a moment to peel toward ${nextChapter.code}.`
        : `Akhir halaman — baca bagian bawah dengan tenang. Scroll ke bawah lagi sejenak lagi untuk membuka ${nextChapter.code}.`
      : isPeeling
        ? locale === 'en'
          ? `Peeling paper corner to ${nextChapter.code} · ${nextChapter.label.en} (${percent}%) — scroll up or pause to cancel`
          : `Menarik sudut kertas menuju ${nextChapter.code} · ${nextChapter.label.id} (${percent}%) — scroll ke atas atau berhenti untuk batal`
        : locale === 'en'
          ? `Keep scrolling down past the fold to peel & turn to ${nextChapter.code} · ${nextChapter.label.en}`
          : `Scroll ke bawah lagi melewati batas halaman untuk menarik sudut kertas ke ${nextChapter.code} · ${nextChapter.label.id}`;

  return (
    <div
      data-testid="paper-peel-cue"
      data-peel-phase={phase}
      className={`mt-4 border border-[#1C1B19]/[0.12] px-4 py-3 transition-colors duration-300 ${
        isPeeling ? 'border-[#9A7B4F]/55 bg-[#FAF7EF]' : 'bg-[#FAF8F3]/65'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
          <ArrowDown
            className={`h-3 w-3 shrink-0 transition-transform duration-200 ${
              isPeeling
                ? 'translate-y-0.5 text-[#9A7B4F]'
                : 'text-[#9A7B4F]/75'
            }`}
            aria-hidden="true"
          />
          <span className={isPeeling ? 'text-[#1C1B19]' : ''}>{statusText}</span>
        </div>

        <span className="font-mono text-[10px] tabular-nums tracking-[0.14em] text-[#9A7B4F]">
          {isPeeling ? `${String(percent).padStart(2, '0')}%` : nextChapter.code}
        </span>
      </div>

      {/* Tactile brass peel-tension bar */}
      <div
        aria-hidden="true"
        className="mt-2.5 h-[2px] w-full overflow-hidden bg-[#1C1B19]/[0.08]"
      >
        <div
          className="h-full w-full origin-left bg-[#9A7B4F] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${clamped})` }}
        />
      </div>
    </div>
  );
}
