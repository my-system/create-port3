'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Play } from 'lucide-react';
import { CHAPTERS, type ChapterId, type Locale } from '@/lib/monograph-data';
import { computeViewportPositionMetrics } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface ViewportProgressBarProps {
  visible: boolean;
  activeChapter: ChapterId;
  readingProgress: number;
  locale: Locale;
  showcaseActive?: boolean;
  onSelectChapter: (chapterId: ChapterId) => void;
  onStartShowcase?: () => void;
}

const CHAPTER_ORDER: readonly ChapterId[] = CHAPTERS.map((ch) => ch.id);

/**
 * Subtle, minimal viewport-bottom monograph position rail.
 * Anchored flush to the lower edge of the viewport with GPU-composited scaleX fill,
 * hairline chapter-quarter ticks, direct chapter navigation, and tabular folio readout.
 */
export function ViewportProgressBar({
  visible,
  activeChapter,
  readingProgress,
  locale,
  showcaseActive = false,
  onSelectChapter,
  onStartShowcase,
}: ViewportProgressBarProps) {
  const metrics = computeViewportPositionMetrics(
    activeChapter,
    CHAPTER_ORDER,
    readingProgress
  );
  const currentChapter =
    CHAPTERS.find((ch) => ch.id === activeChapter) ?? CHAPTERS[0];

  return (
    <motion.aside
      aria-label={
        locale === 'en'
          ? 'Monograph page position indicator'
          : 'Indikator posisi halaman monograf'
      }
      data-testid="viewport-progress-bar"
      data-visible={visible ? 'true' : 'false'}
      data-page={metrics.formattedPage}
      data-progress={metrics.progressRatio.toFixed(3)}
      initial={{ opacity: 0, y: 12 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`no-print fixed bottom-0 left-0 right-0 z-30 border-t border-[#1C1B19]/[0.10] bg-[#F5F2EA]/88 backdrop-blur-xs ${
        visible ? '' : 'pointer-events-none select-none'
      }`}
    >
      {/* Continuous minimal hairline brass progress track with chapter-boundary ticks */}
      <div
        role="progressbar"
        aria-label={
          locale === 'en'
            ? 'Current page position within monograph'
            : 'Posisi halaman saat ini dalam monograf'
        }
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={metrics.percent}
        aria-valuetext={`${
          locale === 'en' ? 'Page' : 'Halaman'
        } ${metrics.formattedPage} / ${metrics.formattedTotal} · ${
          currentChapter.label[locale]
        } (${metrics.formattedPercent})`}
        data-testid="viewport-progress-track"
        className="relative h-[2.5px] w-full overflow-hidden bg-[#1C1B19]/[0.08]"
      >
        <div
          data-testid="viewport-progress-fill"
          className="h-full w-full origin-left bg-[#9A7B4F] transition-transform duration-150 ease-out"
          style={{
            transform: `scaleX(${metrics.progressRatio})`,
          }}
        />
        {metrics.chapterTicks.map((tick) => (
          <span
            key={tick}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#F5F2EA]/90"
            style={{ left: `${tick * 100}%` }}
          />
        ))}
      </div>

      {/* Whisper-quiet editorial folio rail */}
      <div className="mx-auto flex h-6 sm:h-7 max-w-[1380px] items-center justify-between gap-3 px-3 sm:px-8 lg:px-12">
        <nav
          aria-label={
            locale === 'en'
              ? 'Viewport monograph folio markers'
              : 'Penanda bab monograf'
          }
          className="flex items-center gap-3 sm:gap-5 min-w-0"
        >
          {CHAPTERS.map((ch, idx) => {
            const numeral = String(idx + 1).padStart(2, '0');
            const isActive = ch.id === activeChapter;
            const isPast = idx + 1 < metrics.pageNumber;
            const shortTitle =
              ch.id === 'index'
                ? locale === 'en'
                  ? 'Index'
                  : 'Indeks'
                : ch.id === 'plates'
                  ? locale === 'en'
                    ? 'Plates'
                    : 'Karya'
                  : ch.id === 'practice'
                    ? locale === 'en'
                      ? 'Practice'
                      : 'Praktik'
                    : locale === 'en'
                      ? 'Commission'
                      : 'Komisi';

            return (
              <button
                key={ch.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                aria-label={`${
                  locale === 'en' ? 'Go to page' : 'Buka halaman'
                } ${numeral}: ${shortTitle}`}
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onSelectChapter(ch.id);
                }}
                className={`inline-flex items-center gap-1.5 font-mono text-[9.5px] sm:text-[10px] tracking-[0.12em] uppercase tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F] ${
                  isActive
                    ? 'text-[#9A7B4F] font-semibold'
                    : isPast
                      ? 'text-[#1C1B19]/65 hover:text-[#9A7B4F]'
                      : 'text-[#5C5852]/65 hover:text-[#1C1B19]'
                }`}
              >
                <span>{numeral}</span>
                <span className="hidden md:inline text-[9.5px] tracking-[0.1em]">
                  {shortTitle}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {onStartShowcase && !showcaseActive && (
            <button
              type="button"
              data-testid="viewport-play-showcase-button"
              onClick={() => {
                soundEngine.playMechanicalClick();
                onStartShowcase();
              }}
              aria-label={
                locale === 'en'
                  ? 'Play full monograph showcase animation'
                  : 'Putar animasi showcase monograf lengkap'
              }
              className="inline-flex items-center gap-1.5 font-mono text-[9.5px] sm:text-[10px] tracking-[0.12em] uppercase text-[#9A7B4F] transition-colors hover:text-[#1C1B19] whitespace-nowrap cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
            >
              <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              <span>{locale === 'en' ? 'SHOWCASE' : 'SHOWCASE'}</span>
            </button>
          )}

          <div
            data-testid="viewport-page-readout"
            className="flex items-center gap-2 font-mono text-[9.5px] sm:text-[10px] tracking-[0.14em] uppercase tabular-nums text-[#5C5852] whitespace-nowrap shrink-0"
          >
            <span>{locale === 'en' ? 'PAGE' : 'HAL.'}</span>
            <span className="font-semibold text-[#1C1B19]">
              {metrics.formattedPage}
            </span>
            <span aria-hidden="true" className="opacity-35">
              /
            </span>
            <span>{metrics.formattedTotal}</span>
            <span aria-hidden="true" className="opacity-35">
              ·
            </span>
            <span className="text-[#9A7B4F]">{metrics.formattedPercent}</span>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
