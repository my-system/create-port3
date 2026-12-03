'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Printer, Download, Check } from 'lucide-react';
import {
  CAPABILITY_COLUMNS,
  CORE_TECH_STACK,
  EXHIBITION_PLATES,
  PROFILE_MILESTONES,
  STUDIO_PROFILE,
  type Locale,
} from '@/lib/monograph-data';
import { soundEngine } from '@/lib/sound-engine';

interface CvPrintModalProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
}

export function CvPrintModal({ open, locale, onClose }: CvPrintModalProps) {
  const [downloadedTxt, setDownloadedTxt] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handlePrintPdf = () => {
    soundEngine.playPaperRustle();
    window.print();
  };

  const handleDownloadTxt = () => {
    soundEngine.playMechanicalClick();
    const lines = [
      `${STUDIO_PROFILE.monographTitle} · CURRICULUM VITAE (2026)`,
      STUDIO_PROFILE.roleLine,
      `${STUDIO_PROFILE.location} (${STUDIO_PROFILE.timezone}) · Serving Global Clients`,
      `Email: ${STUDIO_PROFILE.email}`,
      '',
      'CORE DISCIPLINES',
      '--------------------------------------------------------------------',
      ...CAPABILITY_COLUMNS.map(
        (c) => `${c.number}. ${c.title}\n   ${c.description[locale]}`
      ),
      '',
      'SELECTED PRODUCTION SYSTEMS',
      '--------------------------------------------------------------------',
      ...EXHIBITION_PLATES.map(
        (p) =>
          `${p.plateNumber} · ${p.title} (${p.year}) — ${p.subtitle[locale]}\n   ${p.summary[locale]}\n   KPIs: ${p.metrics.join(' · ')}`
      ),
      '',
      `PRODUCTION TECH STACK: ${CORE_TECH_STACK.join(', ')}`,
      '',
      'CHRONOLOGICAL EXPERIENCE & EDUCATION (2020–2026)',
      '--------------------------------------------------------------------',
      ...PROFILE_MILESTONES.map(
        (m) => `${m.period} | ${m.title[locale]}\n   ${m.detail[locale]}`
      ),
    ].join('\n');

    try {
      const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Yusuf_Monograph_CV_2026.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Safe fallback in restricted contexts
    }

    setDownloadedTxt(true);
    window.setTimeout(() => setDownloadedTxt(false), 2400);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="cv-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/65 p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="cv-print-shell relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-[#1C1B19]/35 bg-[#FAF8F3] editorial-card-shadow"
          >
            {/* Action Toolbar (Hidden in @media print) */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1B19]/[0.15] bg-[#F5F2EA] px-5 py-3.5 sm:px-8">
              <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em]">
                <span className="font-semibold text-[#9A7B4F]">CV DOSSIER</span>
                <span aria-hidden="true" className="text-[#1C1B19]/30">
                  ·
                </span>
                <span className="text-[#5C5852]">A4 PRINT-TO-PDF EDITION</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center gap-2 bg-[#1C1B19] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {locale === 'en' ? 'PRINT / SAVE PDF' : 'CETAK / SIMPAN PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 border border-[#1C1B19]/25 bg-[#FAF8F3] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                >
                  {downloadedTxt ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#9A7B4F]" aria-hidden="true" />
                      <span>{locale === 'en' ? 'SAVED .TXT' : 'TERUNDUH'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ATS .TXT</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onClose();
                  }}
                  aria-label="Close print-ready CV sheet"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#1C1B19]/25 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable A4 Monograph CV Sheet */}
            <div
              id="monograph-cv-sheet"
              className="flex-1 overflow-y-auto bg-[#FAF8F3] p-6 sm:p-10 text-[#1C1B19]"
            >
              {/* Masthead */}
              <header className="flex flex-col gap-4 border-b-2 border-[#1C1B19] pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B4F]">
                    CURRICULUM VITAE · EDITION 2026
                  </p>
                  <h2
                    id="cv-modal-title"
                    className="mt-1.5 font-serif text-4xl font-normal tracking-[-0.02em] text-[#1C1B19]"
                  >
                    {STUDIO_PROFILE.name}
                  </h2>
                  <p className="mt-1 font-serif italic text-lg text-[#5C5852]">
                    {STUDIO_PROFILE.roleLine}
                  </p>
                </div>

                <div className="space-y-1 font-mono text-[10.5px] text-[#5C5852] sm:text-right">
                  <p className="text-[#1C1B19] font-medium">{STUDIO_PROFILE.email}</p>
                  <p>github.com/my-system</p>
                  <p>
                    {STUDIO_PROFILE.location} · {STUDIO_PROFILE.timezone}
                  </p>
                  <p className="text-[#9A7B4F]">
                    AVAILABILITY: {STUDIO_PROFILE.availability} · GLOBAL REMOTE
                  </p>
                </div>
              </header>

              {/* Profile Statement */}
              <section className="mt-6 border-b border-[#1C1B19]/[0.15] pb-5">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                  01 · {locale === 'en' ? 'EXECUTIVE SUMMARY' : 'RINGKASAN EKSEKUTIF'}
                </h3>
                <p className="mt-2 font-sans text-[13px] leading-[1.68] text-[#1C1B19]/90">
                  {locale === 'en'
                    ? 'Applied Statistician (B.Stat) and Creative Frontend Architect specializing in high-precision digital products—combining Swiss interface systems, 60fps interactive engineering, and auditable SQL/Python business intelligence for international B2B and D2C teams.'
                    : 'Statistisi Terapan (S.Stat) dan Arsitek Frontend Kreatif yang berfokus pada produk digital berpresisi tinggi—menggabungkan sistem antarmuka Swiss, rekayasa interaktif 60fps, dan analitik BI SQL/Python yang teraudit bagi tim B2B dan D2C internasional.'}
                </p>
              </section>

              {/* Selected Production Work */}
              <section className="mt-6 border-b border-[#1C1B19]/[0.15] pb-5">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                  02 · {locale === 'en' ? 'SELECTED PRODUCTION SYSTEMS' : 'SISTEM PRODUKSI TERPILIH'}
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {EXHIBITION_PLATES.map((plate) => (
                    <div
                      key={plate.id}
                      className="border border-[#1C1B19]/[0.14] p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#1C1B19]">
                          {plate.title}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[#9A7B4F]">
                          {plate.year}
                        </span>
                      </div>
                      <p className="mt-0.5 font-serif italic text-[13px] text-[#5C5852]">
                        {plate.subtitle[locale]}
                      </p>
                      <p className="mt-2 font-sans text-[11.5px] leading-relaxed text-[#1C1B19]/85">
                        {plate.summary[locale]}
                      </p>
                      <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#9A7B4F]">
                        {plate.metrics.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Experience & Capabilities Grid */}
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
                <section className="sm:col-span-7">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                    03 · {locale === 'en' ? 'CHRONOLOGICAL LEDGER' : 'PENGALAMAN & PENDIDIKAN'}
                  </h3>
                  <ol className="mt-3 space-y-3.5">
                    {PROFILE_MILESTONES.map((m) => (
                      <li
                        key={m.period}
                        className="border-l border-[#9A7B4F]/50 pl-3.5"
                      >
                        <div className="font-mono text-[10px] font-semibold tabular-nums text-[#9A7B4F]">
                          {m.period}
                        </div>
                        <div className="mt-0.5 font-serif text-[16px] leading-snug text-[#1C1B19]">
                          {m.title[locale]}
                        </div>
                        <p className="mt-1 font-sans text-[11.5px] leading-relaxed text-[#5C5852]">
                          {m.detail[locale]}
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="sm:col-span-5 space-y-5">
                  <div>
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                      04 · {locale === 'en' ? 'CORE DISCIPLINES' : 'DISIPLIN UTAMA'}
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-[12px]">
                      {CAPABILITY_COLUMNS.map((c) => (
                        <li key={c.number}>
                          <span className="font-medium text-[#1C1B19]">
                            {c.title}
                          </span>
                          <span className="block font-mono text-[9.5px] text-[#5C5852]">
                            {c.subtitle[locale]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#1C1B19]/[0.14] pt-4">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F]">
                      05 · {locale === 'en' ? 'TECHNICAL STACK' : 'STACK TEKNOLOGI'}
                    </h3>
                    <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#1C1B19]">
                      {CORE_TECH_STACK.join(' · ')}
                    </p>
                  </div>
                </section>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
