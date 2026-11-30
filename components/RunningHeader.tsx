'use client';

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS, type ChapterId, type Locale } from '@/lib/monograph-data';
import type {
  AmbientSoundscapePhase,
  ChapterProgressSegment,
} from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface RunningHeaderProps {
  activeChapter: ChapterId;
  marginNotesOn: boolean;
  locale: Locale;
  scrolled: boolean;
  soundEnabled: boolean;
  ambientPhase?: AmbientSoundscapePhase;
  readingProgress: number;
  chapterSegments: ChapterProgressSegment[];
  onToggleMarginNotes: () => void;
  onToggleLocale: () => void;
  onToggleSound: () => void;
  onCloseBook: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export function RunningHeader({
  activeChapter,
  marginNotesOn,
  locale,
  scrolled,
  soundEnabled,
  ambientPhase = 'idle',
  readingProgress,
  chapterSegments,
  onToggleMarginNotes,
  onToggleLocale,
  onToggleSound,
  onCloseBook,
  onJumpToSection,
}: RunningHeaderProps) {
  const currentChapter =
    CHAPTERS.find((ch) => ch.id === activeChapter) ?? CHAPTERS[0];

  const clampedOverall = Math.max(0, Math.min(1, readingProgress));
  const percentInt = Math.round(clampedOverall * 100);
  const formattedPercent = String(percentInt).padStart(2, '0');

  const resolvedSegments: ChapterProgressSegment[] = CHAPTERS.map((ch, idx) => {
    const match = chapterSegments.find((seg) => seg.id === ch.id);
    if (match) return match;
    const activeIdx = CHAPTERS.findIndex((c) => c.id === activeChapter);
    return {
      id: ch.id,
      progress: idx < activeIdx ? 1 : 0,
      status: idx < activeIdx ? 'read' : idx === activeIdx ? 'active' : 'upcoming',
    };
  });

  return (
    <header
      className={`relative w-full border-b border-[#1C1B19]/[0.14] transition-colors duration-300 ${
        scrolled ? 'bg-[#F5F2EA]/95' : 'bg-[#F5F2EA]/82'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-8 lg:px-12">
        {/* Left: Monograph Running Title */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playMechanicalClick();
            onJumpToSection('act-index');
          }}
          className="font-mono text-[11px] sm:text-[12px] font-medium tracking-[0.12em] uppercase text-[#1C1B19] transition-colors hover:text-[#9A7B4F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          YUSUF<span className="hidden sm:inline"> — MONOGRAPH</span>
        </button>

        {/* Center: Dynamic Active Chapter & 4-Chapter Book Folio Progress Stepper */}
        <div className="hidden md:flex items-center gap-3.5 min-w-0">
          <div
            data-testid="active-chapter-indicator"
            aria-live="polite"
            className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#5C5852] whitespace-nowrap shrink-0"
          >
            <span className="text-[#9A7B4F] font-medium">{currentChapter.code}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1C1B19]">{currentChapter.label[locale]}</span>
          </div>

          <span
            aria-hidden="true"
            className="hidden lg:block h-3.5 w-px bg-[#1C1B19]/15 shrink-0"
          />

          {/* Interactive 4-Chapter Book Folio Marks */}
          <nav
            aria-label={
              locale === 'en'
                ? 'Monograph chapter progress navigation'
                : 'Navigasi progres bab monograf'
            }
            className="hidden lg:flex items-center gap-2 shrink-0"
          >
            {CHAPTERS.map((ch, idx) => {
              const seg = resolvedSegments[idx];
              const numeral = String(idx + 1).padStart(2, '0');
              const isActive = seg.status === 'active';
              const isRead = seg.status === 'read';

              return (
                <button
                  key={ch.id}
                  type="button"
                  aria-current={isActive ? 'location' : undefined}
                  aria-label={`${ch.code} · ${ch.label[locale]}`}
                  title={`${ch.code} · ${ch.label[locale]}`}
                  onClick={() => {
                    soundEngine.playPaperRustle();
                    onJumpToSection(ch.sectionId);
                  }}
                  className="group flex flex-col items-center gap-1 py-0.5 px-1 cursor-pointer focus-visible:outline-1 focus-visible:outline-[#9A7B4F]"
                >
                  <span
                    className={`font-mono text-[10px] leading-none tracking-[0.14em] tabular-nums transition-colors ${
                      isActive
                        ? 'text-[#9A7B4F] font-semibold'
                        : isRead
                          ? 'text-[#1C1B19]/80 group-hover:text-[#9A7B4F]'
                          : 'text-[#5C5852]/55 group-hover:text-[#1C1B19]'
                    }`}
                  >
                    {numeral}
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative block h-[2px] w-5 overflow-hidden bg-[#1C1B19]/[0.12]"
                  >
                    <span
                      className={`block h-full w-full origin-left bg-[#9A7B4F] transition-transform duration-150 ease-out ${
                        isActive ? 'opacity-100' : 'opacity-70'
                      }`}
                      style={{
                        transform: `scaleX(${Math.max(0, Math.min(1, seg.progress))})`,
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </nav>

          <span
            data-testid="reading-depth-percent"
            className="font-mono text-[10px] tracking-[0.12em] tabular-nums text-[#9A7B4F] whitespace-nowrap shrink-0"
          >
            {formattedPercent}%
          </span>
        </div>

        {/* Right: Audio Toggle, Margin Notes Toggle, EN / ID Toggle, [ CLOSE BOOK ] */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            data-testid="ambient-sound-toggle"
            data-ambient-phase={ambientPhase}
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled
                ? locale === 'en'
                  ? ambientPhase === 'ended'
                    ? 'Ambient soundscape faded at monograph end — click to mute studio audio'
                    : 'Mute ambient soundscape and studio audio'
                  : ambientPhase === 'ended'
                    ? 'Suara ambient mereda di akhir monograf — klik untuk mematikan audio'
                    : 'Matikan suara ambient dan audio studio'
                : locale === 'en'
                  ? 'Enable ambient soundscape and studio audio'
                  : 'Aktifkan suara ambient dan audio studio'
            }
            title={
              soundEnabled
                ? locale === 'en'
                  ? ambientPhase === 'ended'
                    ? 'Ambient soundscape faded out at monograph end'
                    : 'Architect’s Studio Ambient: ON (click to mute)'
                  : ambientPhase === 'ended'
                    ? 'Suara ambient mereda di akhir monograf'
                    : 'Suara Ambient Studio: AKTIF (klik untuk matikan)'
                : locale === 'en'
                  ? 'Architect’s Studio Ambient: OFF (click to enable)'
                  : 'Suara Ambient Studio: MATI (klik untuk aktifkan)'
            }
            onClick={onToggleSound}
            className={`inline-flex h-7 items-center justify-center gap-1.5 px-1.5 sm:px-2 border font-mono text-[10px] sm:text-[11px] tracking-[0.08em] uppercase whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
              soundEnabled && ambientPhase === 'playing'
                ? 'border-[#9A7B4F] bg-[#9A7B4F]/10 text-[#9A7B4F] font-medium'
                : soundEnabled
                  ? 'border-[#1C1B19]/20 text-[#1C1B19] hover:border-[#9A7B4F] hover:text-[#9A7B4F]'
                  : 'border-[#1C1B19]/15 text-[#5C5852]/65 hover:border-[#9A7B4F] hover:text-[#1C1B19]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
              {locale === 'en' ? 'AMBIENT' : 'AMBIENT'}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={marginNotesOn}
            onClick={() => {
              soundEngine.playMechanicalClick();
              onToggleMarginNotes();
            }}
            className={`px-1.5 sm:px-2.5 py-1 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.1em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              marginNotesOn
                ? 'border-[#9A7B4F] bg-[#9A7B4F]/12 text-[#9A7B4F] font-medium'
                : 'border-[#1C1B19]/20 text-[#5C5852] hover:border-[#9A7B4F] hover:text-[#1C1B19]'
            }`}
          >
            <span className="hidden sm:inline">MARGIN NOTES: </span>
            <span className="sm:hidden">NOTES: </span>
            {marginNotesOn ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick();
              onToggleLocale();
            }}
            aria-label={locale === 'en' ? 'Switch language to Indonesian' : 'Switch language to English'}
            className="px-1.5 sm:px-2 py-1 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.12em] uppercase border border-[#1C1B19]/20 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className={locale === 'en' ? 'text-[#9A7B4F] font-semibold' : 'text-[#5C5852]'}>
              EN
            </span>
            <span className="mx-0.5 sm:mx-1 text-[#1C1B19]/30">/</span>
            <span className={locale === 'id' ? 'text-[#9A7B4F] font-semibold' : 'text-[#5C5852]'}>
              ID
            </span>
          </button>

          <button
            type="button"
            title={
              locale === 'en'
                ? 'Close book & return to intro (Esc)'
                : 'Tutup buku & kembali ke intro (Esc)'
            }
            onClick={() => {
              soundEngine.playPaperRustle();
              onCloseBook();
            }}
            className="font-mono text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.1em] uppercase text-[#1C1B19] transition-colors hover:text-[#9A7B4F] whitespace-nowrap shrink-0 cursor-pointer pl-0.5 sm:pl-1"
          >
            [ CLOSE<span className="hidden sm:inline"> BOOK</span> ]
          </button>
        </div>
      </div>

      {/* Mobile & Tablet (< lg) Compact 4-Chapter Page-Turn Strip */}
      <nav
        aria-label={
          locale === 'en'
            ? 'Mobile chapter switcher'
            : 'Pemilih bab monograf seluler'
        }
        className="flex lg:hidden h-9 items-center justify-between border-t border-[#1C1B19]/[0.1] px-3 sm:px-8"
      >
        <div className="grid w-full grid-cols-4 gap-1">
          {CHAPTERS.map((ch, idx) => {
            const seg = resolvedSegments[idx];
            const numeral = String(idx + 1).padStart(2, '0');
            const isActive = seg.status === 'active';
            const shortLabel =
              ch.id === 'index'
                ? locale === 'en'
                  ? 'INDEX'
                  : 'INDEKS'
                : ch.id === 'plates'
                  ? locale === 'en'
                    ? 'PLATES'
                    : 'KARYA'
                  : ch.id === 'practice'
                    ? locale === 'en'
                      ? 'PRACTICE'
                      : 'PRAKTIK'
                    : locale === 'en'
                      ? 'BOOK'
                      : 'KOMISI';

            return (
              <button
                key={ch.id}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onJumpToSection(ch.sectionId);
                }}
                className={`flex items-center justify-center gap-1 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#9A7B4F] font-semibold'
                    : 'text-[#5C5852] hover:text-[#1C1B19]'
                }`}
              >
                <span className="tabular-nums opacity-75">{numeral}</span>
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 4-Chapter Segmented Brass Reading Progress Rail (GPU-composited scaleX across all viewports) */}
      <div
        role="progressbar"
        aria-label={
          locale === 'en'
            ? 'Monograph reading progress across four chapters'
            : 'Progres membaca monograf melalui empat bab'
        }
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentInt}
        aria-valuetext={`${currentChapter.code} · ${currentChapter.label[locale]} (${percentInt}%)`}
        data-testid="reading-progress-bar"
        className="pointer-events-none absolute bottom-0 left-0 right-0 grid h-[3px] w-full grid-cols-4 gap-[3px] bg-transparent"
      >
        {CHAPTERS.map((ch, idx) => {
          const seg = resolvedSegments[idx];
          const clampedSeg = Math.max(0, Math.min(1, seg.progress));
          const isActive = seg.status === 'active';
          return (
            <div
              key={ch.id}
              data-testid={`chapter-progress-${ch.id}`}
              data-status={seg.status}
              data-progress={clampedSeg.toFixed(2)}
              className="relative h-full w-full overflow-hidden bg-[#1C1B19]/[0.08]"
            >
              <div
                className={`h-full w-full origin-left bg-[#9A7B4F] transition-transform duration-150 ease-out ${
                  isActive ? 'opacity-100' : 'opacity-75'
                }`}
                style={{
                  transform: `scaleX(${clampedSeg})`,
                }}
              />
            </div>
          );
        })}
      </div>
    </header>
  );
}
