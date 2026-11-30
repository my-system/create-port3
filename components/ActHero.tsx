'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { TOC_ITEMS, type Locale } from '@/lib/monograph-data';
import { MarginNote } from './MarginNote';
import { soundEngine } from '@/lib/sound-engine';

interface ActHeroProps {
  locale: Locale;
  marginNotesOn: boolean;
  revealed: boolean;
  onJumpToSection: (sectionId: string) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ActHero({
  locale,
  marginNotesOn,
  revealed,
  onJumpToSection,
}: ActHeroProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number>(0);
  const activePreview = TOC_ITEMS[hoveredIndex] ?? TOC_ITEMS[0];

  return (
    <section
      id="act-index"
      aria-labelledby="hero-title"
      className="relative border-b border-[#1C1B19]/[0.14] py-14 sm:py-20 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
        {/* Left Column (~55% -> 7 cols): Editorial Book Title Page */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div data-margin-anchor="hero-title">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.42, delay: 0.04, ease: EASE_OUT_EXPO }}
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]"
            >
              PORTFOLIO ARCHIVE · EDITION 2026
            </motion.p>

            <h1
              id="hero-title"
              className="mt-6 font-serif font-normal tracking-[-0.02em] text-[#1C1B19] text-balance"
              style={{
                fontSize: 'clamp(2.75rem, 5vw, 4.5rem)',
                lineHeight: 1.05,
              }}
            >
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.48, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="block"
              >
                Yusuf —
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.48, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="block italic text-[#1C1B19]/92"
              >
                Creative Developer,
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 14 }}
                animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.48, delay: 0.2, ease: EASE_OUT_EXPO }}
                className="block"
              >
                UI/UX &amp; Data Analyst.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.46, delay: 0.26, ease: EASE_OUT_EXPO }}
              className="mt-7 max-w-[46ch] font-sans text-[16px] leading-[1.65] text-[#5C5852]"
            >
              {locale === 'en'
                ? 'Designing high-precision digital products—uniting interface architecture, 60fps frontend engineering, and evidence-based business analytics.'
                : 'Merancang produk digital berpresisi tinggi—menggabungkan arsitektur antarmuka, rekayasa frontend 60fps, dan analitik bisnis berbasis bukti.'}
            </motion.p>

            {/* Primary & Secondary Clean Architectural CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.44, delay: 0.32, ease: EASE_OUT_EXPO }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onJumpToSection('act-plates');
                }}
                className="inline-flex items-center gap-2.5 bg-[#1C1B19] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors duration-200 hover:bg-[#9A7B4F] whitespace-nowrap cursor-pointer"
              >
                <span>
                  {locale === 'en'
                    ? 'Explore Selected Plates'
                    : 'Jelajahi Exhibition Plates'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onJumpToSection('act-commission');
                }}
                className="inline-flex items-center gap-2 border border-[#1C1B19] px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors duration-200 hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap cursor-pointer"
              >
                <span>
                  {locale === 'en' ? 'Commission Inquiry' : 'Ajukan Komisi'}
                </span>
              </button>
            </motion.div>
          </div>

          {/* Quiet Archival Metadata Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={revealed ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.48, delay: 0.38, ease: EASE_OUT_EXPO }}
            className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#1C1B19]/[0.12] pt-5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#5C5852]"
          >
            <span>PALU, INDONESIA · WITA (UTC+8)</span>
            <span aria-hidden="true">·</span>
            <span>B.STAT APPLIED STATISTICS</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#9A7B4F]">AVAILABLE Q2–Q4 2026</span>
          </motion.div>
        </div>

        {/* Right Column (~45% -> 5 cols): Interactive Book Table of Contents */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div data-margin-anchor="hero-toc">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.42, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="flex items-baseline justify-between border-b border-[#1C1B19]/20 pb-3"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1C1B19]">
                {locale === 'en' ? 'TABLE OF CONTENTS' : 'DAFTAR ISI'}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A7B4F]">
                ACTS 01–04
              </span>
            </motion.div>

            <motion.ol
              initial={{ opacity: 0 }}
              animate={revealed ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.42, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="divide-y divide-[#1C1B19]/[0.15] border-b border-[#1C1B19]/[0.15]"
            >
              {TOC_ITEMS.map((item, idx) => {
                const isHovered = hoveredIndex === idx;
                return (
                  <motion.li
                    key={item.number}
                    initial={{ opacity: 0, y: 10 }}
                    animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{
                      duration: 0.42,
                      delay: 0.18 + idx * 0.05,
                      ease: EASE_OUT_EXPO,
                    }}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onFocus={() => setHoveredIndex(idx)}
                      onClick={() => {
                        soundEngine.playPaperRustle();
                        onJumpToSection(item.targetId);
                      }}
                      className="group flex w-full items-baseline justify-between gap-4 py-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <motion.span
                          animate={{ x: isHovered ? 6 : 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          className="font-mono text-[12px] font-medium tabular-nums text-[#9A7B4F] shrink-0"
                        >
                          {item.number}
                        </motion.span>
                        <div className="min-w-0">
                          <span className="block font-serif text-[21px] sm:text-[22px] leading-tight text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]">
                            {item.title[locale]}
                          </span>
                          <span className="mt-0.5 block font-serif italic text-[13px] text-[#5C5852]">
                            {item.meta[locale]}
                          </span>
                        </div>
                      </div>

                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                          isHovered
                            ? 'text-[#9A7B4F] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#1C1B19]/35'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </motion.li>
                );
              })}
            </motion.ol>

            {/* Crisp Sharp Mini Preview Card Responding to Hovered TOC Row */}
            <motion.div
              data-testid="toc-preview-card"
              initial={{ opacity: 0, y: 12 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.45, delay: 0.36, ease: EASE_OUT_EXPO }}
              className="mt-5 border border-[#1C1B19]/[0.15] bg-[#FAF8F3]/95 p-5 editorial-card-shadow min-h-[128px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activePreview.number}-${locale}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A7B4F]">
                    <span>{activePreview.previewTag[locale]}</span>
                    <span className="tabular-nums">§ {activePreview.number}</span>
                  </div>
                  <p className="mt-2 font-serif text-[18px] leading-snug text-[#1C1B19]">
                    {activePreview.previewHeadline[locale]}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5852]">
                    {activePreview.previewDetail[locale]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Responsive (< xl) Curatorial Margin Note Fallback for Act 01 */}
          <div className="mt-6 xl:hidden">
            <MarginNote
              visible={marginNotesOn}
              noteId="note-02"
              locale={locale}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
