'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import {
  CAPABILITY_COLUMNS,
  CORE_TECH_STACK,
  PROFILE_MILESTONES,
  type Locale,
} from '@/lib/monograph-data';
import { MarginNote } from './MarginNote';
import { soundEngine } from '@/lib/sound-engine';

interface ActPracticeProps {
  locale: Locale;
  marginNotesOn: boolean;
  onOpenCv: () => void;
}

export function ActPractice({ locale, marginNotesOn, onOpenCv }: ActPracticeProps) {
  return (
    <section
      id="act-practice"
      aria-labelledby="practice-heading"
      className="relative border-b border-[#1C1B19]/[0.14] py-16 sm:py-22 lg:py-26"
    >
      {/* Capabilities Header */}
      <div
        data-margin-anchor="practice-header"
        className="flex flex-col gap-4 border-b border-[#1C1B19]/[0.14] pb-8 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
            {locale === 'en'
              ? 'ACT 03 · CAPABILITIES & TECHNICAL PRACTICE'
              : 'ACT 03 · KAPABILITAS & PRAKTIK TEKNIS'}
          </p>
          <h2
            id="practice-heading"
            className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#1C1B19]"
          >
            {locale === 'en'
              ? 'Three Disciplines, One Coherent System'
              : 'Tiga Disiplin dalam Satu Sistem Utuh'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playPaperRustle();
            onOpenCv();
          }}
          className="inline-flex items-center gap-2 border border-[#1C1B19] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{locale === 'en' ? 'CV / Print PDF' : 'CV / Cetak PDF'}</span>
        </button>
      </div>

      {/* 3-Column Hairline Capabilities Layout */}
      <div className="mt-10 grid grid-cols-1 divide-y divide-[#1C1B19]/[0.14] lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
        {CAPABILITY_COLUMNS.map((col, idx) => (
          <article
            key={col.number}
            className={`flex flex-col justify-between py-7 lg:py-2 ${
              idx === 0
                ? 'lg:pr-9'
                : idx === 1
                  ? 'lg:px-9'
                  : 'lg:pl-9'
            }`}
          >
            <div>
              <div className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#9A7B4F]">
                {col.number}
              </div>
              <h3 className="mt-3 font-serif text-[26px] leading-tight text-[#1C1B19]">
                {col.title}
              </h3>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C5852]">
                {col.subtitle[locale]}
              </p>
              <p className="mt-4 font-sans text-sm leading-[1.7] text-[#5C5852]">
                {col.description[locale]}
              </p>
            </div>

            <ul className="mt-6 space-y-2 border-t border-[#1C1B19]/[0.12] pt-4 text-xs text-[#1C1B19]">
              {col.deliverables[locale].map((item) => (
                <li key={item} className="flex items-baseline gap-2.5">
                  <span aria-hidden="true" className="font-mono text-[#9A7B4F]">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      {/* Profile, Methodology & Core Tech Stack (#act-profile anchor) */}
      <div
        id="act-profile"
        data-margin-anchor="profile-anchor"
        className="mt-14 grid grid-cols-1 gap-10 border-t border-[#1C1B19]/[0.14] pt-12 lg:grid-cols-12 lg:gap-12"
      >
        {/* Left: Editorial Profile & Tech Stack */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-7">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A7B4F]">
              {locale === 'en'
                ? 'PROFILE & METHODOLOGY'
                : 'PROFIL & METODOLOGI'}
            </p>
            <h3 className="mt-3 font-serif text-2xl sm:text-3xl leading-snug text-[#1C1B19]">
              {locale === 'en'
                ? 'Statistical rigor paired with tactile Swiss interface craft.'
                : 'Ketepatan statistika berpadu dengan kriya antarmuka Swiss yang taktil.'}
            </h3>
            <p className="mt-4 font-sans text-sm leading-[1.75] text-[#5C5852]">
              {locale === 'en'
                ? 'Trained formally in Applied Statistics (B.Stat) and operating from Palu for international teams, I treat every web product as a measurable instrument—defining clear conversion hypotheses, prototyping in real code, and validating impact through clean data models.'
                : 'Berlatar belakang Statistika Terapan (S.Stat) dan berkarya dari Palu untuk klien internasional, saya memperlakukan setiap produk web sebagai instrumen terukur—merumuskan hipotesis konversi yang jelas, membangun prototipe dalam kode nyata, dan memvalidasi dampaknya lewat model data yang bersih.'}
            </p>
          </div>

          {/* Core Tech Stack Ledger */}
          <div className="border-t border-[#1C1B19]/[0.14] pt-5">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#5C5852]">
              {locale === 'en' ? 'PRODUCTION TECH STACK' : 'STACK TEKNOLOGI PRODUKSI'}
            </div>
            <p className="mt-2.5 font-mono text-[13px] leading-relaxed tracking-[0.04em] text-[#1C1B19]">
              {CORE_TECH_STACK.join(' · ')}
            </p>
          </div>

          <div className="xl:hidden">
            <MarginNote
              visible={marginNotesOn}
              noteId="note-04"
              locale={locale}
            />
          </div>
        </div>

        {/* Right: Chronological Practice Ledger */}
        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-[#1C1B19]/[0.14] pb-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1C1B19]">
              {locale === 'en' ? 'CHRONOLOGICAL LEDGER' : 'CATATAN KRONOLOGIS'}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] tabular-nums text-[#9A7B4F]">
              2020–2026
            </span>
          </div>

          <ol className="divide-y divide-[#1C1B19]/[0.14] border-b border-[#1C1B19]/[0.14]">
            {PROFILE_MILESTONES.map((item) => (
              <li
                key={item.period}
                className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-4"
              >
                <div className="sm:col-span-3 font-mono text-[11.5px] font-medium tabular-nums text-[#9A7B4F]">
                  {item.period}
                </div>
                <div className="sm:col-span-9">
                  <h4 className="font-serif text-[20px] leading-snug text-[#1C1B19]">
                    {item.title[locale]}
                  </h4>
                  <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#5C5852]">
                    {item.detail[locale]}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
