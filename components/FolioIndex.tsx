'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  CASE_STUDY_DOSSIERS,
  type CaseStudyDossier,
  type FolioId,
} from '@/lib/monograph-data';
import { DossierPlateArt } from './DossierPlateArt';
import { soundEngine } from '@/lib/sound-engine';

interface FolioIndexProps {
  onSelectFolio: (id: FolioId) => void;
  onOpenDossier: (dossier: CaseStudyDossier) => void;
}

export function FolioIndex({ onSelectFolio, onOpenDossier }: FolioIndexProps) {
  const featuredDossiers = CASE_STUDY_DOSSIERS.filter((d) => d.featured);

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      {/* Top Centered Archival Metadata Bar */}
      <div className="flex items-center justify-center border-b border-[#1A1917]/15 pb-3">
        <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase text-[#5A564E] text-center">
          PALU, ID · GLOBAL B2B · EST. 2021
        </p>
      </div>

      {/* Main Asymmetric 2-Part Architectural Spread */}
      <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10 py-1">
        {/* Left Column (~38% -> 5 of 12 cols): Identity & B2B Manifesto */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pt-1 sm:pt-3"
          >
            <h1 className="font-sans text-6xl sm:text-7xl xl:text-[5.25rem] font-semibold tracking-[-0.04em] leading-[0.92] text-[#1A1917]">
              YUSUF
            </h1>
            <p className="mt-2.5 font-serif italic text-2xl sm:text-3xl text-[#1A1917]/90">
              — Creative Developer
            </p>
            <p className="mt-3 font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
              UI/UX ARCHITECT · CREATIVE FRONTEND · B.STAT
            </p>
          </motion.div>

          {/* Bottom-Left B2B Manifesto Block */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-md border-t border-[#1A1917]/20 pt-5"
          >
            <div className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase text-[#1A1917]">
              B2B &amp; INTERNATIONAL
            </div>
            <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#5A564E]">
              Bridging statistical precision and visual craft through digital
              systems, interactive WebGL monographs, and bespoke interfaces for
              ambitious startups, agencies, and global institutions.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onSelectFolio('works');
                }}
                className="group inline-flex items-center gap-2 bg-[#1A1917] px-4 py-2 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#FAF8F2] transition-colors hover:bg-[#D95D24] whitespace-nowrap cursor-pointer"
              >
                <span>View All Works</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onSelectFolio('booking');
                }}
                className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#1A1917] border-b border-[#1A1917]/40 pb-1 transition-colors hover:border-[#D95D24] hover:text-[#D95D24] whitespace-nowrap cursor-pointer"
              >
                Commission a Project
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Area (~62% -> 7 of 12 cols): 2 Elevated Physical Case-Study Dossier Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
          {featuredDossiers.map((dossier, idx) => (
            <motion.button
              key={dossier.id}
              type="button"
              onClick={() => {
                soundEngine.playMechanicalClick();
                onOpenDossier(dossier);
              }}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.48,
                delay: 0.1 + idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group flex flex-col justify-between text-left bg-[#FAF8F2] border border-[#1A1917]/15 p-5 sm:p-6 monograph-paper-shadow transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#D95D24]/55 hover:monograph-paper-shadow-hover focus-visible:outline-2 focus-visible:outline-[#D95D24] cursor-pointer"
            >
              <div className="flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1A1917]/18">
                  <span className="font-serif italic text-sm text-[#5A564E]">
                    Case-Study Dossier
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#D95D24]">
                    OPEN →
                  </span>
                </div>

                <h2 className="mt-3.5 font-sans text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#1A1917] group-hover:text-[#D95D24] transition-colors">
                  {dossier.number} / {dossier.title}
                </h2>
                <p className="mt-1 min-h-[2.25rem] text-xs leading-relaxed text-[#5A564E] line-clamp-2">
                  {dossier.subtitle}
                </p>

                <div className="mt-3.5 flex-1 flex flex-col justify-center">
                  <DossierPlateArt slug={dossier.slug} tall />
                </div>

                {/* Concise editorial deck + quantitative proof line */}
                <p className="mt-4 text-xs leading-relaxed text-[#5A564E] line-clamp-2">
                  {dossier.summary}
                </p>
                <div className="mt-3 flex items-center gap-4 border-t border-[#1A1917]/10 pt-2.5 font-mono text-[10px] tabular-nums text-[#1A1917]">
                  <span>
                    <strong className="font-semibold text-[#D95D24]">
                      {dossier.metrics[0]?.value}
                    </strong>{' '}
                    <span className="text-[#5A564E]">{dossier.metrics[0]?.label}</span>
                  </span>
                  <span aria-hidden="true" className="text-[#1A1917]/25">
                    ·
                  </span>
                  <span>
                    <strong className="font-semibold">{dossier.metrics[1]?.value}</strong>{' '}
                    <span className="text-[#5A564E]">{dossier.metrics[1]?.label}</span>
                  </span>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#1A1917]/14">
                <div className="font-mono text-[9.5px] font-semibold tracking-[0.11em] uppercase text-[#1A1917]">
                  {dossier.projectType}
                </div>
                <div className="mt-1 font-mono text-[9.5px] tracking-[0.08em] uppercase text-[#5A564E]">
                  {dossier.metaLine}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
