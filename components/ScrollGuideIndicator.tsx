'use client';

import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import type { Locale } from '@/lib/monograph-data';
import type { ScrollGuideState } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface ScrollGuideIndicatorProps {
  state: ScrollGuideState;
  locale: Locale;
  onScrollStep: (targetY: number) => void;
}

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Subtle bottom-right architectural vertical scroll indicator.
 * Appears exclusively while reading long monograph chapters with substantial
 * vertical content below the fold, and yields cleanly once near the bottom fold,
 * during corner-peel page turns, or when modal/showcase overlays are open.
 */
export function ScrollGuideIndicator({
  state,
  locale,
  onScrollStep,
}: ScrollGuideIndicatorProps) {
  const prefersReducedMotion = useReducedMotion();

  const labelText = locale === 'en' ? 'SCROLL' : 'GULIR';
  const ariaLabel =
    locale === 'en'
      ? `Scroll down to explore more of this chapter (${state.formattedPercent} read)`
      : `Gulir ke bawah untuk menjelajahi bab ini (${state.formattedPercent} terbaca)`;

  return (
    <AnimatePresence>
      {state.visible && (
        <motion.div
          key="monograph-scroll-guide"
          data-testid="scroll-guide-indicator"
          data-visible="true"
          data-local-progress={state.localProgress.toFixed(2)}
          data-percent={state.percent}
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
          }
          animate={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
          }
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
          className="no-print fixed bottom-11 right-4 sm:right-6 z-20"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playPaperRustle();
              onScrollStep(state.nextScrollTargetY);
            }}
            aria-label={ariaLabel}
            title={ariaLabel}
            className="group flex flex-col items-center gap-2 border border-[#1C1B19]/[0.14] bg-[#F5F2EA]/92 px-2 py-2.5 text-[#5C5852] shadow-[0_6px_22px_rgba(28,27,25,0.06)] transition-colors duration-200 hover:border-[#9A7B4F]/65 hover:bg-[#FAF7F0] hover:text-[#1C1B19] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
          >
            {/* Vertical Archival Label */}
            <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-[#5C5852] transition-colors duration-200 group-hover:text-[#9A7B4F] [writing-mode:vertical-rl]">
              {labelText}
            </span>

            {/* Vertical Hairline Plumb-Line with Live Chapter Fill & Descending Brass Pulse */}
            <span
              aria-hidden="true"
              className="relative h-9 w-[1.5px] overflow-hidden bg-[#1C1B19]/[0.14]"
            >
              {/* Live local vertical reading depth */}
              <span
                className="absolute inset-x-0 top-0 h-full origin-top bg-[#9A7B4F]/75 transition-transform duration-150 ease-out"
                style={{
                  transform: `scaleY(${Math.max(0.06, state.localProgress)})`,
                }}
              />

              {/* Animated descending brass light-drop guiding vertical exploration */}
              {!prefersReducedMotion && (
                <motion.span
                  animate={{
                    y: [-12, 38],
                    opacity: [0, 0.95, 0.95, 0],
                  }}
                  transition={{
                    duration: 2.15,
                    repeat: Infinity,
                    repeatDelay: 0.35,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-transparent via-[#9A7B4F] to-[#1C1B19]"
                />
              )}
            </span>

            {/* Subtle Breathing Arrow */}
            <motion.span
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? { y: 0 }
                  : {
                      y: [0, 2.5, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: 2.15,
                      repeat: Infinity,
                      repeatDelay: 0.35,
                      ease: 'easeInOut',
                    }
              }
              className="text-[#9A7B4F] transition-transform duration-200 group-hover:translate-y-0.5"
            >
              <ArrowDown className="h-3 w-3" strokeWidth={1.75} />
            </motion.span>

            {/* Quiet Tabular Chapter Depth Readout */}
            <span className="font-mono text-[8.5px] tabular-nums tracking-[0.06em] text-[#5C5852]/85 group-hover:text-[#1C1B19]">
              {state.formattedPercent}
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
