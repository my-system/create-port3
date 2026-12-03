'use client';

import React from 'react';
import { CHAPTERS, type ChapterId, type Locale } from '@/lib/monograph-data';
import {
  computeTopReadingIndicatorState,
  type ChapterProgressSegment,
} from '@/lib/statistics';

interface TopReadingProgressProps {
  visible: boolean;
  activeChapter: ChapterId;
  readingProgress: number;
  chapterSegments: ChapterProgressSegment[];
  locale: Locale;
}

const CHAPTER_ORDER: readonly ChapterId[] = CHAPTERS.map((ch) => ch.id);

/**
 * Architectural top-edge reading progress indicator anchored flush at the top
 * of the monograph shell. Tracks real-time scroll depth across all four chapters
 * via GPU-composited scaleX brass segments and a live leading scroll nib.
 */
export function TopReadingProgress({
  visible,
  activeChapter,
  readingProgress,
  chapterSegments,
  locale,
}: TopReadingProgressProps) {
  const currentChapter =
    CHAPTERS.find((ch) => ch.id === activeChapter) ?? CHAPTERS[0];

  const indicator = computeTopReadingIndicatorState(
    activeChapter,
    CHAPTER_ORDER,
    readingProgress,
    chapterSegments
  );

  return (
    <div
      data-testid="top-reading-progress"
      data-visible={visible ? 'true' : 'false'}
      data-chapter={activeChapter}
      data-progress={indicator.overallRatio.toFixed(3)}
      className={`no-print pointer-events-none fixed top-0 left-0 right-0 z-40 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        role="progressbar"
        aria-label={
          locale === 'en'
            ? 'Monograph reading progress across four chapters'
            : 'Progres membaca monograf melalui empat bab'
        }
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indicator.percent}
        aria-valuetext={`${currentChapter.code} · ${currentChapter.label[locale]} (${indicator.formattedPercent})`}
        data-testid="reading-progress-bar"
        className="relative grid h-[3.5px] w-full grid-cols-4 gap-[2px] bg-[#F5F2EA]/95"
      >
        {CHAPTERS.map((ch, idx) => {
          const seg = indicator.segments[idx];
          const clampedSeg = Math.max(0, Math.min(1, seg.progress));
          const isActive = seg.status === 'active';

          return (
            <div
              key={ch.id}
              data-testid={`chapter-progress-${ch.id}`}
              data-status={seg.status}
              data-progress={clampedSeg.toFixed(2)}
              className="relative h-full w-full overflow-hidden bg-[#1C1B19]/[0.10]"
            >
              <div
                className={`h-full w-full origin-left transition-transform duration-150 ease-out ${
                  isActive
                    ? 'bg-[#9A7B4F] opacity-100'
                    : 'bg-[#9A7B4F]/85 opacity-80'
                }`}
                style={{
                  transform: `scaleX(${clampedSeg})`,
                }}
              />
            </div>
          );
        })}

        {/* Subtle leading brass nib indicating exact live scroll position */}
        {indicator.showLeadingTip && (
          <span
            aria-hidden="true"
            data-testid="top-reading-progress-nib"
            className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-[#7A5E35] shadow-[0_0_6px_rgba(154,123,79,0.55)] transition-[left] duration-150 ease-out"
            style={{ left: `${indicator.leadingTipPercent}%` }}
          />
        )}
      </div>
    </div>
  );
}
