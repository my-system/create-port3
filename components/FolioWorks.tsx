'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CASE_STUDY_DOSSIERS,
  PROJECT_FILTERS,
  type CaseStudyDossier,
  type ProjectCategory,
} from '@/lib/monograph-data';
import { filterProjects } from '@/lib/statistics';
import { DossierPlateArt } from './DossierPlateArt';
import { soundEngine } from '@/lib/sound-engine';

interface FolioWorksProps {
  onOpenDossier: (dossier: CaseStudyDossier) => void;
}

export function FolioWorks({ onOpenDossier }: FolioWorksProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('ALL');
  const visibleDossiers = filterProjects(CASE_STUDY_DOSSIERS, activeFilter);

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Minimal Architectural Filter Bar */}
      <div className="flex flex-col gap-3 border-b border-[#1A1917]/20 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5A564E]">
            CURATED MONOGRAPH INDEX · 2024–2026
          </p>
          <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1A1917]">
            Selected Archive{' '}
            <span className="font-serif italic font-normal text-[#5A564E]">
              (01–06)
            </span>
          </h1>
        </div>

        <div
          role="group"
          aria-label="Filter case studies by discipline"
          className="flex flex-wrap items-center gap-1.5"
        >
          {PROJECT_FILTERS.map((category) => {
            const isActive = category === activeFilter;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setActiveFilter(category);
                }}
                className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1917] text-[#FAF8F2]'
                    : 'border border-[#1A1917]/25 bg-[#F7F4EC] text-[#5A564E] hover:border-[#D95D24] hover:text-[#1A1917]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count note */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
        <span>
          SHOWING {String(visibleDossiers.length).padStart(2, '0')} OF 06 DOSSIERS
        </span>
        <span>CLICK ANY PLATE TO INSPECT 3 ANALYTICAL LENSES</span>
      </div>

      {/* Responsive Grid of Physical Case-Study Dossier Cards */}
      <div
        data-testid="works-grid"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 lg:gap-5"
      >
        {visibleDossiers.map((dossier, idx) => (
          <motion.button
            key={dossier.id}
            type="button"
            aria-label={`Open dossier ${dossier.number} ${dossier.title}`}
            onClick={() => {
              soundEngine.playMechanicalClick();
              onOpenDossier(dossier);
            }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: idx * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group flex flex-col justify-between text-left bg-[#FAF8F2] border border-[#1A1917]/15 p-4 sm:p-5 monograph-paper-shadow transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#D95D24]/55 hover:monograph-paper-shadow-hover focus-visible:outline-2 focus-visible:outline-[#D95D24] cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1A1917]/15">
                <span className="font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E]">
                  {dossier.category} · {dossier.year}
                </span>
                <span className="font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#D95D24]">
                  READ →
                </span>
              </div>

              <h2 className="mt-3 font-sans text-base font-semibold tracking-[-0.02em] text-[#1A1917] group-hover:text-[#D95D24] transition-colors">
                {dossier.number} / {dossier.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5A564E] line-clamp-2">
                {dossier.subtitle}
              </p>

              <div className="mt-3.5">
                <DossierPlateArt slug={dossier.slug} compact />
              </div>
            </div>

            <div className="mt-3.5 pt-2.5 border-t border-[#1A1917]/14">
              <div className="font-mono text-[9.5px] tracking-[0.08em] uppercase text-[#5A564E] truncate">
                {dossier.metaLine}
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
