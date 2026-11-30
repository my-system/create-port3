'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { ChapterId, Locale } from '@/lib/monograph-data';
import {
  MARGIN_NOTES_CATALOG,
  computeMarginNoteLayout,
  type AnchorMeasurement,
  type ComputedMarginPlacement,
} from '@/lib/margin-notes';
import { soundEngine } from '@/lib/sound-engine';

interface MarginNotesOverlayProps {
  visible: boolean;
  locale: Locale;
  activeChapter: ChapterId;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onJumpToAnchor: (anchorId: string) => void;
}

/**
 * Context-Aware Outer-Margin Curatorial Annotations Overlay (Desktop xl+):
 * Uses absolute positioning inside the monograph stage to place thin, brass-colored (#9A7B4F)
 * text blocks in the left & right outer margins, connected directly to measured section anchors
 * via delicate animated SVG leader lines with zero layout shift.
 */
export function MarginNotesOverlay({
  visible,
  locale,
  activeChapter,
  stageRef,
  onJumpToAnchor,
}: MarginNotesOverlayProps) {
  const [stageDims, setStageDims] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [placements, setPlacements] = useState<ComputedMarginPlacement[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const measureAnchors = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const width = stageRect.width;
    const height = stageEl.scrollHeight;

    // Only compute outer-margin rails when viewport has sufficient desktop margin space (>= 1280px)
    if (width < 1260) {
      setStageDims({ width, height });
      setPlacements([]);
      return;
    }

    const measurements: AnchorMeasurement[] = [];
    for (const def of MARGIN_NOTES_CATALOG) {
      const target = stageEl.querySelector<HTMLElement>(
        `[data-margin-anchor="${def.anchorId}"]`
      );
      if (!target) continue;
      const rect = target.getBoundingClientRect();
      // Anchor vertically near the visual header/eyebrow top of the target element
      const anchorY = rect.top - stageRect.top + Math.min(rect.height * 0.25, 22);
      measurements.push({
        id: def.id,
        side: def.side,
        anchorY,
        anchorLeft: rect.left - stageRect.left,
        anchorRight: rect.right - stageRect.left,
      });
    }

    const noteWidth = width >= 1480 ? 190 : 172;
    const edgeInset = width >= 1480 ? 28 : 18;

    const computed = computeMarginNoteLayout(measurements, {
      stageWidth: width,
      noteWidth,
      edgeInset,
      estimatedNoteHeight: 148,
      minVerticalGap: 28,
      targetOffset: 12,
    });

    setStageDims({ width, height });
    setPlacements(computed);
  }, [stageRef]);

  useEffect(() => {
    if (!visible) return;

    const initTimer = window.setTimeout(measureAnchors, 40);
    const midTimer = window.setTimeout(measureAnchors, 360);
    const settleTimer = window.setTimeout(measureAnchors, 560);

    const stageEl = stageRef.current;
    let observer: ResizeObserver | null = null;
    if (stageEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureAnchors();
      });
      observer.observe(stageEl);
    }

    window.addEventListener('resize', measureAnchors, { passive: true });
    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(midTimer);
      window.clearTimeout(settleTimer);
      observer?.disconnect();
      window.removeEventListener('resize', measureAnchors);
    };
  }, [visible, locale, activeChapter, stageRef, measureAnchors]);

  return (
    <AnimatePresence>
      {visible && placements.length > 0 && stageDims.width >= 1260 && (
        <motion.div
          data-testid="margin-notes-overlay"
          aria-label={
            locale === 'en'
              ? 'Monograph curatorial margin annotations'
              : 'Catatan margin kuratorial monograf'
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="no-print hidden xl:block pointer-events-none absolute inset-0 z-10 overflow-visible"
        >
          {/* Full-stage SVG layer for subtle brass leader lines & section anchor nodes */}
          <svg
            aria-hidden="true"
            width={stageDims.width}
            height={stageDims.height}
            viewBox={`0 0 ${stageDims.width} ${stageDims.height}`}
            fill="none"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {placements.map((item, idx) => {
              const def = MARGIN_NOTES_CATALOG.find((n) => n.id === item.id);
              if (!def) return null;
              const isFocused =
                hoveredId === item.id ||
                (hoveredId === null && def.chapterId === activeChapter);

              return (
                <g key={item.id}>
                  {/* Subtle orthogonal brass leader line */}
                  <motion.path
                    d={item.svgPath}
                    stroke="#9A7B4F"
                    strokeWidth={isFocused ? 1.15 : 0.85}
                    strokeOpacity={isFocused ? 0.78 : 0.38}
                    strokeDasharray={isFocused ? 'none' : '2.5 3'}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    exit={{ pathLength: 0, opacity: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.045,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />

                  {/* Tiny square tick at the margin note edge */}
                  <motion.circle
                    cx={item.startX}
                    cy={item.startY}
                    r={1.75}
                    fill="#9A7B4F"
                    fillOpacity={isFocused ? 0.9 : 0.45}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.22, delay: idx * 0.045 }}
                  />

                  {/* Hollow brass target ring pinned at the linked section edge */}
                  <motion.circle
                    cx={item.targetX}
                    cy={item.targetY}
                    r={isFocused ? 3.5 : 2.75}
                    fill="#F5F2EA"
                    stroke="#9A7B4F"
                    strokeWidth={isFocused ? 1.3 : 1}
                    strokeOpacity={isFocused ? 0.95 : 0.55}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.28, delay: 0.16 + idx * 0.045 }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Absolutely Positioned Thin Brass Text Blocks in Outer Left & Right Margins */}
          {placements.map((item, idx) => {
            const def = MARGIN_NOTES_CATALOG.find((n) => n.id === item.id);
            if (!def) return null;

            const isChapterActive = def.chapterId === activeChapter;
            const isHovered = hoveredId === item.id;
            const isHighlighted = isHovered || (hoveredId === null && isChapterActive);
            const isLeft = item.side === 'left';

            return (
              <motion.aside
                key={item.id}
                data-testid={`margin-note-${def.index}`}
                data-side={item.side}
                data-active={isChapterActive ? 'true' : 'false'}
                initial={{ opacity: 0, x: isLeft ? -10 : 10 }}
                animate={{
                  opacity: isHighlighted ? 1 : 0.68,
                  x: 0,
                }}
                exit={{ opacity: 0, x: isLeft ? -8 : 8 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  position: 'absolute',
                  top: item.noteTop,
                  left: item.noteLeft,
                  width: item.noteWidth,
                }}
                className={`pointer-events-auto border-t pt-2 transition-colors duration-200 ${
                  isHighlighted
                    ? 'border-[#9A7B4F]/85 text-[#9A7B4F]'
                    : 'border-[#9A7B4F]/40 text-[#9A7B4F]/85'
                } ${isLeft ? 'text-right' : 'text-left'}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onJumpToAnchor(def.anchorId);
                  }}
                  className={`block w-full cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F] ${
                    isLeft ? 'text-right' : 'text-left'
                  }`}
                >
                  <div
                    className={`flex flex-col gap-0.5 font-mono uppercase text-[#9A7B4F] ${
                      isLeft ? 'items-end' : 'items-start'
                    }`}
                  >
                    <span className="text-[9px] font-semibold tracking-[0.18em] tabular-nums whitespace-nowrap opacity-80">
                      § {def.index}
                    </span>
                    <span className="text-[9.5px] font-medium leading-[1.38] tracking-[0.14em]">
                      {def.title[locale]}
                    </span>
                  </div>
                  <p className="mt-1.5 font-serif italic text-[13px] leading-[1.52] text-[#83663E]">
                    {def.body[locale]}
                  </p>
                </button>
              </motion.aside>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
