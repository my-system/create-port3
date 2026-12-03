'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Code2,
} from 'lucide-react';
import type { ExhibitionPlate, Locale } from '@/lib/monograph-data';
import { PlateMediaFrame } from './PlateMediaFrame';
import { soundEngine } from '@/lib/sound-engine';

interface PlateSpreadModalProps {
  plate: ExhibitionPlate | null;
  plateIndex: number;
  totalPlates: number;
  locale: Locale;
  onClose: () => void;
  onNavigatePlate: (direction: 'prev' | 'next') => void;
  onCommissionSimilar: (plateTitle: string) => void;
}

/**
 * Taschen-inspired 2-Page Book Spread Modal:
 * Left Page: Interactive Short Video Reel / Cover / 1080p Showcase, Metadata, Live Demo & GitHub
 * Right Page: Overview -> Key Features & Architecture -> Curatorial Highlight & Metrics
 * Footer: Direct Prev / Next Plate browsing + ArrowLeft / ArrowRight keyboard support
 */
export function PlateSpreadModal({
  plate,
  plateIndex,
  totalPlates,
  locale,
  onClose,
  onNavigatePlate,
  onCommissionSimilar,
}: PlateSpreadModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copied = plate !== null && copiedId === plate.id;

  useEffect(() => {
    if (!plate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundEngine.playPaperRustle();
        onNavigatePlate('prev');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        soundEngine.playPaperRustle();
        onNavigatePlate('next');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plate, onClose, onNavigatePlate]);

  const primaryUrl = plate ? plate.liveUrl ?? plate.githubUrl : '';

  const handleCopyPreviewUrl = async () => {
    if (!plate) return;
    soundEngine.playMechanicalClick();
    try {
      await navigator.clipboard.writeText(primaryUrl);
    } catch {
      // Safe fallback when clipboard API is unavailable
    }
    setCopiedId(plate.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === plate.id ? null : prev));
    }, 2400);
  };

  return (
    <AnimatePresence>
      {plate && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spread-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/65 p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#1C1B19]/35 bg-[#F5F2EA] editorial-card-shadow"
          >
            {/* Top Running Spread Strip */}
            <div className="flex items-center justify-between gap-4 border-b border-[#1C1B19]/[0.15] px-5 py-3.5 sm:px-8">
              <div className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em]">
                <span className="font-semibold text-[#9A7B4F]">
                  {plate.plateNumber}
                </span>
                <span aria-hidden="true" className="text-[#1C1B19]/30">
                  ·
                </span>
                <span className="tabular-nums text-[#5C5852]">
                  {String(plateIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalPlates).padStart(2, '0')}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline text-[#1C1B19]/30"
                >
                  ·
                </span>
                <span className="hidden sm:inline text-[#5C5852]">
                  {plate.category}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onClose();
                }}
                aria-label="Close exhibition plate spread"
                className="inline-flex h-8 w-8 items-center justify-center border border-[#1C1B19]/25 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* 2-Page Book Spread Content with Central Spine Crease */}
            <div className="relative grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-2">
              {/* Central Book Spine Gutter Shadow on Desktop */}
              <div
                aria-hidden="true"
                className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 w-8 -translate-x-1/2"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(28,27,25,0.06) 48%, rgba(28,27,25,0.14) 50%, rgba(28,27,25,0.05) 52%, transparent 100%)',
                }}
              />

              {/* LEFT PAGE: Exhibition Media Stage & Technical Specifications */}
              <div className="flex flex-col justify-between gap-6 border-b border-[#1C1B19]/[0.14] p-6 sm:p-8 lg:border-b-0 lg:pr-10">
                <div>
                  <h2
                    id="spread-modal-title"
                    className="font-mono text-xl sm:text-[22px] font-semibold tracking-[0.02em] text-[#1C1B19]"
                  >
                    {plate.title}
                  </h2>
                  <p className="mt-1 font-serif italic text-[17px] text-[#5C5852]">
                    {plate.subtitle[locale]}
                  </p>

                  <div className="mt-5">
                    <PlateMediaFrame
                      key={plate.id}
                      media={plate.media}
                      title={plate.title}
                      locale={locale}
                      mode="spread"
                    />
                  </div>

                  <dl className="mt-5 divide-y divide-[#1C1B19]/[0.12] border-y border-[#1C1B19]/[0.14] text-xs">
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                        {locale === 'en' ? 'Category' : 'Kategori'}
                      </dt>
                      <dd className="text-right font-medium text-[#1C1B19]">
                        {plate.category}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                        {locale === 'en' ? 'Repository' : 'Repositori'}
                      </dt>
                      <dd className="text-right font-mono text-[11px] text-[#1C1B19]">
                        my-system/{plate.repoName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                        {locale === 'en' ? 'Role' : 'Peran'}
                      </dt>
                      <dd className="text-right text-[#1C1B19]">
                        {plate.role[locale]}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                        Stack
                      </dt>
                      <dd className="text-right font-mono text-[10.5px] text-[#1C1B19]">
                        {plate.stack.join(' · ')}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Live Demo + GitHub + Copy Link Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {plate.liveUrl && (
                    <a
                      href={plate.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => soundEngine.playMechanicalClick()}
                      className="inline-flex items-center gap-2 bg-[#1C1B19] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] whitespace-nowrap"
                    >
                      <span>{locale === 'en' ? 'LIVE DEMO' : 'LIVE DEMO'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <a
                    href={plate.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => soundEngine.playMechanicalClick()}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                      plate.liveUrl
                        ? 'border border-[#1C1B19] text-[#1C1B19] hover:border-[#9A7B4F] hover:text-[#9A7B4F]'
                        : 'bg-[#1C1B19] text-[#F5F2EA] hover:bg-[#9A7B4F]'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GITHUB</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyPreviewUrl}
                    aria-label={
                      locale === 'en' ? 'Copy project URL' : 'Salin tautan proyek'
                    }
                    className="inline-flex items-center gap-1.5 border border-[#1C1B19]/25 px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#9A7B4F]"
                          aria-hidden="true"
                        />
                        <span>{locale === 'en' ? 'COPIED' : 'DISALIN'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>URL</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* RIGHT PAGE: Overview -> Key Features -> Curatorial Highlight & Metrics */}
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:pl-10">
                <div className="space-y-6">
                  <div>
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      01 · {locale === 'en' ? 'PROJECT OVERVIEW' : 'IKHTISAR KARYA'}
                    </div>
                    <p className="mt-2 font-sans text-sm leading-[1.7] text-[#1C1B19]/90">
                      {plate.summary[locale]}
                    </p>
                  </div>

                  <div className="border-t border-[#1C1B19]/[0.12] pt-5">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      02 ·{' '}
                      {locale === 'en'
                        ? 'KEY FEATURES & ARCHITECTURE'
                        : 'FITUR UTAMA & ARSITEKTUR'}
                    </div>
                    <ul className="mt-3 space-y-2.5 font-sans text-sm leading-relaxed text-[#1C1B19]/90">
                      {plate.features[locale].map((feat) => (
                        <li key={feat} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#9A7B4F]"
                          >
                            —
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#1C1B19]/[0.12] pt-5">
                    <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                      03 ·{' '}
                      {locale === 'en'
                        ? 'CURATORIAL HIGHLIGHT'
                        : 'SOROTAN KURATORIAL'}
                    </div>
                    <p className="mt-2 font-serif italic text-[16px] leading-[1.6] text-[#5C5852]">
                      &ldquo;{plate.whyShowcase[locale]}&rdquo;
                    </p>
                  </div>

                  {/* Signature Metrics Strip */}
                  <div className="grid grid-cols-3 gap-3 border-y border-[#1C1B19]/[0.16] py-4">
                    {plate.metrics.map((metric, idx) => (
                      <div key={metric}>
                        <div className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#5C5852]">
                          {idx === 0
                            ? 'CORE ENGINE'
                            : idx === 1
                              ? 'SIGNATURE'
                              : 'DELIVERY'}
                        </div>
                        <div className="mt-1 font-mono text-xs sm:text-[13px] font-semibold tracking-[0.06em] text-[#1C1B19]">
                          {metric}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                    {plate.plateNumber} · {plate.year}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick();
                      onCommissionSimilar(plate.title);
                    }}
                    className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9A7B4F] border-b border-[#9A7B4F] pb-0.5 transition-colors hover:text-[#1C1B19] hover:border-[#1C1B19] whitespace-nowrap cursor-pointer"
                  >
                    {locale === 'en'
                      ? 'COMMISSION SIMILAR SYSTEM →'
                      : 'KOMISI SISTEM SERUPA →'}
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Folio Turning Strip: Prev / Next Plate */}
            <div className="flex items-center justify-between gap-4 border-t border-[#1C1B19]/[0.15] bg-[#FAF8F3] px-5 py-3 sm:px-8">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onNavigatePlate('prev');
                }}
                className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors hover:text-[#9A7B4F] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'en' ? 'PREV PLATE' : 'PLATE SEBELUMNYA'}</span>
              </button>

              <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#5C5852]">
                ← / →{' '}
                {locale === 'en'
                  ? 'TURN SPREAD · ESC CLOSE'
                  : 'PINDAH PLATE · ESC TUTUP'}
              </span>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onNavigatePlate('next');
                }}
                className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors hover:text-[#9A7B4F] cursor-pointer"
              >
                <span>{locale === 'en' ? 'NEXT PLATE' : 'PLATE BERIKUTNYA'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
