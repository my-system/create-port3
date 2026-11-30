'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  EXHIBITION_PLATES,
  type ExhibitionPlate,
  type Locale,
} from '@/lib/monograph-data';
import { PlateVisual } from './PlateVisuals';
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
  return (
    <section
      id="act-plates"
      aria-labelledby="plates-heading"
      className="relative border-b border-[#1C1B19]/[0.14] py-16 sm:py-22 lg:py-26"
    >
      {/* Chapter Header */}
      <div
        data-margin-anchor="plates-header"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end pb-10 border-b border-[#1C1B19]/[0.14]"
      >
        <div className="lg:col-span-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
            {locale === 'en'
              ? 'ACT 02 · SELECTED EXHIBITION PLATES'
              : 'ACT 02 · KARYA PAMERAN TERPILIH'}
          </p>
          <h2
            id="plates-heading"
            className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#1C1B19]"
          >
            {locale === 'en'
              ? 'Catalog of Production Systems & Digital Flagships'
              : 'Katalog Sistem Produksi & Flagship Digital'}
          </h2>
        </div>

        <div className="lg:col-span-4 lg:text-right">
          <p className="font-sans text-sm leading-relaxed text-[#5C5852]">
            {locale === 'en'
              ? 'Inspect any plate to open the full 2-page book spread: problem framing, UX & data architecture, and measurable outcomes.'
              : 'Klik setiap plate untuk membuka bentangan buku 2 halaman: perumusan masalah, arsitektur UX & data, serta dampak terukur.'}
          </p>
        </div>
      </div>

      {/* Responsive (< xl) Curatorial Margin Note Fallback for Act 02 */}
      {marginNotesOn && (
        <div className="mt-6 max-w-2xl xl:hidden">
          <MarginNote
            visible={marginNotesOn}
            noteId="note-03"
            locale={locale}
          />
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

        {EXHIBITION_PLATES.map((plate, index) => (
          <motion.article
            key={plate.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.4,
              delay: (index % 2) * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="flex flex-col"
          >
            <button
              type="button"
              aria-label={`Open ${plate.plateNumber} ${plate.title}`}
              onClick={() => {
                soundEngine.playPaperRustle();
                onOpenPlate(plate);
              }}
              className="group flex h-full flex-col justify-between text-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-[#9A7B4F] cursor-pointer"
            >
              <div>
                {/* Plate Number & Year Hairline Header */}
                <div className="flex items-center justify-between gap-4 border-b border-[#1C1B19]/[0.15] pb-3">
                  <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] uppercase">
                    <span className="font-semibold text-[#9A7B4F]">
                      {plate.plateNumber}
                    </span>
                    <span aria-hidden="true" className="text-[#1C1B19]/30">
                      ·
                    </span>
                    <span className="text-[#5C5852] tabular-nums">{plate.year}</span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#5C5852] transition-colors group-hover:text-[#9A7B4F]">
                    <span>{locale === 'en' ? 'OPEN SPREAD' : 'BUKA SPREAD'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                {/* Razor-Sharp Title & Italic Subtitle */}
                <div className="mt-4">
                  <h3 className="font-mono text-[17px] sm:text-[18px] font-semibold tracking-[0.04em] text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                    {plate.title}
                  </h3>
                  <p className="mt-1 font-serif italic text-[17px] leading-snug text-[#5C5852]">
                    {plate.subtitle[locale]}
                  </p>
                </div>

                {/* Crisp HTML/SVG Interactive Plate Visual */}
                <div className="mt-5 editorial-card-shadow transition-shadow duration-300 group-hover:editorial-card-shadow-hover">
                  <PlateVisual plateId={plate.id} />
                </div>

                {/* Editorial Summary */}
                <p className="mt-4 font-sans text-sm leading-relaxed text-[#5C5852]">
                  {plate.summary[locale]}
                </p>
              </div>

              {/* Clean Unboxed Monospace Metrics Line (Zero Pills) */}
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#1C1B19]/[0.14] pt-3.5 font-mono text-[10.5px] tracking-[0.1em] uppercase tabular-nums text-[#1C1B19]">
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
            </button>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
