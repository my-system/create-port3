'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Code2,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import {
  EXHIBITION_PLATES,
  SPECIALIST_ARCHIVE,
  type ExhibitionPlate,
  type Locale,
} from '@/lib/monograph-data';
import { filterCatalogByCategory } from '@/lib/statistics';
import { PlateMediaFrame } from './PlateMediaFrame';
import { MarginNote } from './MarginNote';
import { soundEngine } from '@/lib/sound-engine';

interface ActPlatesProps {
  locale: Locale;
  marginNotesOn: boolean;
  onOpenPlate: (plate: ExhibitionPlate) => void;
}

export function ActPlates({
  locale,
  marginNotesOn,
  onOpenPlate,
}: ActPlatesProps) {
  const [flagshipCategory, setFlagshipCategory] = useState<string>('all');
  const [archiveCategory, setArchiveCategory] = useState<string>('all');
  const [expandedArchiveId, setExpandedArchiveId] = useState<string | null>(null);

  const flagshipCategories = useMemo(
    () => Array.from(new Set(EXHIBITION_PLATES.map((p) => p.category))),
    []
  );

  const archiveCategories = useMemo(
    () => Array.from(new Set(SPECIALIST_ARCHIVE.map((p) => p.category))),
    []
  );

  const visiblePlates = useMemo(
    () => filterCatalogByCategory(EXHIBITION_PLATES, flagshipCategory),
    [flagshipCategory]
  );

  const visibleArchive = useMemo(
    () => filterCatalogByCategory(SPECIALIST_ARCHIVE, archiveCategory),
    [archiveCategory]
  );

  return (
    <section
      id="act-plates"
      aria-labelledby="plates-heading"
      className="relative border-b border-[#1C1B19]/[0.14] py-16 sm:py-22 lg:py-26"
    >
      {/* TIER 1 HEADER */}
      <div
        data-margin-anchor="plates-header"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end pb-9 border-b border-[#1C1B19]/[0.14]"
      >
        <div className="lg:col-span-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
            {locale === 'en'
              ? 'ACT 02 · TIER 1 FLAGSHIP EXHIBITION PLATES (08 WORKS)'
              : 'ACT 02 · 8 KARYA UTAMA FLAGSHIP (TIER 1)'}
          </p>
          <h2
            id="plates-heading"
            className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#1C1B19]"
          >
            {locale === 'en'
              ? 'Flagship Interactive Web, 3D & AI Production Systems'
              : 'Karya Utama Web Sinematik, 3D Interaktif & Sistem AI'}
          </h2>
        </div>

        <div className="lg:col-span-4 lg:text-right">
          <p className="font-sans text-sm leading-relaxed text-[#5C5852]">
            {locale === 'en'
              ? 'Hover or press Play on any plate for lightweight short motion reels, inspect the full 2-page spread, or launch the live Vercel deployment and GitHub repository.'
              : 'Arahkan kursor atau tekan Putar untuk pratinjau klip animasi ringan, buka detail spread 2 halaman, atau luncurkan Live Demo Vercel & repositori GitHub.'}
          </p>
        </div>
      </div>

      {/* Category Filter Strip (Hairline Architectural Underline Tabs — Zero Pills) */}
      <div
        role="tablist"
        aria-label={locale === 'en' ? 'Filter flagship works by category' : 'Filter karya utama berdasarkan kategori'}
        className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-b border-[#1C1B19]/[0.12] pb-3.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={flagshipCategory === 'all'}
          onClick={() => {
            soundEngine.playMechanicalClick();
            setFlagshipCategory('all');
          }}
          className={`pb-1 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer border-b ${
            flagshipCategory === 'all'
              ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
              : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
          }`}
        >
          {locale === 'en' ? 'ALL FLAGSHIPS' : 'SEMUA UTAMA'} ({EXHIBITION_PLATES.length})
        </button>

        {flagshipCategories.map((cat) => {
          const isSelected = flagshipCategory === cat;
          const count = EXHIBITION_PLATES.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                soundEngine.playMechanicalClick();
                setFlagshipCategory(cat);
              }}
              className={`pb-1 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer border-b ${
                isSelected
                  ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                  : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Responsive (< xl) Curatorial Margin Note Fallback for Act 02 */}
      {marginNotesOn && (
        <div className="mt-6 max-w-2xl xl:hidden">
          <MarginNote visible={marginNotesOn} noteId="note-03" locale={locale} />
        </div>
      )}

      {/* Taschen/Kinfolk 2-Column Exhibition Catalog with Crisp 1px Vertical Book-Fold Spine */}
      <div
        data-testid="exhibition-plates-grid"
        className="relative mt-10 grid grid-cols-1 gap-y-12 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-16"
      >
        {/* Subtle 1px vertical center fold line on desktop */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#1C1B19]/[0.14]"
        />

        {visiblePlates.map((plate, index) => (
          <motion.article
            key={plate.id}
            data-testid={`flagship-plate-${plate.id}`}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: 0.38,
              delay: (index % 2) * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group flex flex-col justify-between"
          >
            <div>
              {/* Plate Number, Year & Category Hairline Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1B19]/[0.15] pb-3">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase">
                  <span className="font-semibold text-[#9A7B4F]">
                    {plate.plateNumber}
                  </span>
                  <span aria-hidden="true" className="text-[#1C1B19]/30">
                    ·
                  </span>
                  <span className="text-[#5C5852] tabular-nums">{plate.year}</span>
                </div>

                <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5C5852]">
                  {plate.category}
                </span>
              </div>

              {/* Clickable Razor-Sharp Title & Italic Subtitle */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onOpenPlate(plate);
                }}
                aria-label={`Open ${plate.plateNumber} ${plate.title}`}
                className="mt-4 block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
              >
                <h3 className="font-mono text-[16.5px] sm:text-[17.5px] font-semibold tracking-[0.02em] text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                  {plate.title}
                </h3>
                <p className="mt-1 font-serif italic text-[16.5px] leading-snug text-[#5C5852]">
                  {plate.subtitle[locale]}
                </p>
              </button>

              {/* Real Cover Photo & Lightweight Short Video Preview Frame */}
              <div className="mt-4 editorial-card-shadow transition-shadow duration-300 group-hover:editorial-card-shadow-hover">
                <PlateMediaFrame
                  media={plate.media}
                  title={plate.title}
                  locale={locale}
                  mode="card"
                  onOpenSpread={() => onOpenPlate(plate)}
                />
              </div>

              {/* Editorial Summary */}
              <p className="mt-4 font-sans text-sm leading-relaxed text-[#5C5852]">
                {plate.summary[locale]}
              </p>

              {/* Unboxed Monospace Tech Stack Line (Zero Pills) */}
              <p className="mt-3 font-mono text-[10.5px] leading-relaxed tracking-[0.06em] text-[#1C1B19]/80">
                {plate.stack.join(' · ')}
              </p>
            </div>

            {/* Footer Metrics + Clean Sibling Action Links (No Nested Interactive Elements) */}
            <div className="mt-5 space-y-3 border-t border-[#1C1B19]/[0.14] pt-3.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.12em] uppercase tabular-nums text-[#5C5852]">
                {plate.metrics.map((metric, mIdx) => (
                  <React.Fragment key={metric}>
                    <span className={mIdx === 2 ? 'text-[#9A7B4F] font-semibold' : ''}>
                      {metric}
                    </span>
                    {mIdx < plate.metrics.length - 1 && (
                      <span aria-hidden="true" className="text-[#1C1B19]/30">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPaperRustle();
                    onOpenPlate(plate);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#1C1B19] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'en' ? 'OPEN SPREAD' : 'DETAIL SPREAD'}</span>
                </button>

                {plate.liveUrl && (
                  <a
                    href={plate.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playMechanicalClick()}
                    className="inline-flex items-center gap-1.5 border border-[#1C1B19] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === 'en' ? 'LIVE DEMO' : 'LIVE DEMO'}</span>
                  </a>
                )}

                <a
                  href={plate.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => soundEngine.playMechanicalClick()}
                  className="inline-flex items-center gap-1.5 border border-[#1C1B19]/25 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C5852] transition-colors hover:border-[#9A7B4F] hover:text-[#1C1B19]"
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* TIER 2 — 10 CURATED SPECIALIST WORKS ARCHIVE (#act-archive)               */}
      {/* ========================================================================= */}
      <div
        id="act-archive"
        className="mt-20 scroll-mt-24 border-t-2 border-[#1C1B19] pt-14"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end pb-7 border-b border-[#1C1B19]/[0.14]">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
              {locale === 'en'
                ? 'TIER 2 · SPECIALIST WORKS ARCHIVE & INDEX (10 WORKS)'
                : 'TIER 2 · ARSIP & INDEKS KARYA SPESIALIS (10 KARYA)'}
            </p>
            <h3 className="mt-2.5 font-serif text-2xl sm:text-3xl lg:text-[2.25rem] font-normal leading-tight tracking-[-0.02em] text-[#1C1B19]">
              {locale === 'en'
                ? 'Curated Business Apps, Applied Statistics, SaaS & AI Utilities'
                : 'Aplikasi Bisnis, Statistika Terapan, SaaS & Utilitas AI Pilihan'}
            </h3>
          </div>

          <div className="lg:col-span-4 lg:text-right">
            <p className="font-sans text-sm leading-relaxed text-[#5C5852]">
              {locale === 'en'
                ? 'Ten production specialist repositories—expand any row for feature highlights and archival media previews.'
                : 'Sepuluh repositori spesialis terpilih—buka baris mana saja untuk melihat fitur inti dan pratinjau media arsip.'}
            </p>
          </div>
        </div>

        {/* Archive Category Filter */}
        <div
          role="tablist"
          aria-label={locale === 'en' ? 'Filter specialist archive' : 'Filter arsip spesialis'}
          className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#1C1B19]/[0.12] pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={archiveCategory === 'all'}
            onClick={() => {
              soundEngine.playMechanicalClick();
              setArchiveCategory('all');
            }}
            className={`pb-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer border-b ${
              archiveCategory === 'all'
                ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
            }`}
          >
            {locale === 'en' ? 'ALL SPECIALIST' : 'SEMUA ARSIP'} ({SPECIALIST_ARCHIVE.length})
          </button>

          {archiveCategories.map((cat) => {
            const isSelected = archiveCategory === cat;
            const count = SPECIALIST_ARCHIVE.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setArchiveCategory(cat);
                }}
                className={`pb-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer border-b ${
                  isSelected
                    ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                    : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Hairline Editorial Index Ledger */}
        <ol
          data-testid="specialist-archive-list"
          className="divide-y divide-[#1C1B19]/[0.14] border-b border-[#1C1B19]/[0.14]"
        >
          {visibleArchive.map((item) => {
            const isExpanded = expandedArchiveId === item.id;
            return (
              <li
                key={item.id}
                data-testid={`specialist-item-${item.id}`}
                className="py-5 transition-colors"
              >
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
                  {/* Index & Category */}
                  <div className="lg:col-span-2 flex items-baseline gap-3 lg:flex-col lg:gap-1">
                    <span className="font-mono text-[12px] font-semibold tabular-nums text-[#9A7B4F]">
                      {item.index}
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#5C5852]">
                      {item.category}
                    </span>
                  </div>

                  {/* Title, Tagline & Stack */}
                  <div className="lg:col-span-6">
                    <h4 className="font-serif text-[20px] leading-snug text-[#1C1B19]">
                      {item.title}
                    </h4>
                    <p className="mt-1 font-sans text-sm leading-relaxed text-[#5C5852]">
                      {item.tagline[locale]}
                    </p>
                    <p className="mt-2 font-mono text-[10px] tracking-[0.06em] text-[#1C1B19]/75">
                      {item.stack.join(' · ')}
                    </p>
                  </div>

                  {/* Direct Actions */}
                  <div className="lg:col-span-4 flex flex-wrap items-center gap-2.5 lg:justify-end">
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => soundEngine.playMechanicalClick()}
                        className="inline-flex items-center gap-1 border border-[#1C1B19] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F]"
                      >
                        <span>LIVE DEMO</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}

                    <a
                      href={item.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playMechanicalClick()}
                      className="inline-flex items-center gap-1 border border-[#1C1B19]/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852] transition-colors hover:border-[#9A7B4F] hover:text-[#1C1B19]"
                    >
                      <span>GITHUB</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        soundEngine.playMechanicalClick();
                        setExpandedArchiveId(isExpanded ? null : item.id);
                      }}
                      className="inline-flex items-center gap-1 border border-[#1C1B19]/20 bg-[#FAF8F3] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                    >
                      <span>
                        {isExpanded
                          ? locale === 'en'
                            ? 'HIDE'
                            : 'TUTUP'
                          : locale === 'en'
                            ? 'DOSSIER'
                            : 'DETAIL'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expandable Archival Dossier Drawer */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[#1C1B19]/[0.1] bg-[#FAF8F3]/85 p-5 lg:grid-cols-12">
                        <div className={item.media ? 'lg:col-span-7' : 'lg:col-span-12'}>
                          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                            {locale === 'en'
                              ? `REPOSITORY · my-system/${item.repoName}`
                              : `REPOSITORI · my-system/${item.repoName}`}
                          </p>
                          <p className="mt-2 font-sans text-sm leading-relaxed text-[#1C1B19]/90">
                            {item.summary[locale]}
                          </p>
                          <ul className="mt-4 space-y-1.5 text-xs text-[#5C5852]">
                            {item.features.map((feat) => (
                              <li key={feat} className="flex items-baseline gap-2">
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-[#9A7B4F]"
                                >
                                  —
                                </span>
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {item.media && (
                          <div className="lg:col-span-5">
                            <PlateMediaFrame
                              media={item.media}
                              title={item.title}
                              locale={locale}
                              mode="spread"
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
