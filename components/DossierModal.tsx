'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowUpRight, Code2, Check } from 'lucide-react';
import type { CaseStudyDossier } from '@/lib/monograph-data';
import { DossierPlateArt } from './DossierPlateArt';
import { soundEngine } from '@/lib/sound-engine';

interface DossierModalProps {
  dossier: CaseStudyDossier | null;
  onClose: () => void;
  onCommissionProject: (projectTitle: string) => void;
}

export function DossierModal({
  dossier,
  onClose,
  onCommissionProject,
}: DossierModalProps) {
  const [activeLensId, setActiveLensId] = useState<'design' | 'engineering' | 'impact'>('design');
  const [copiedUrl, setCopiedUrl] = useState<'live' | 'source' | null>(null);

  useEffect(() => {
    setActiveLensId('design');
    setCopiedUrl(null);
  }, [dossier?.id]);

  useEffect(() => {
    if (!dossier) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dossier, onClose]);

  const handleCopyReference = async (type: 'live' | 'source', url: string) => {
    soundEngine.playMechanicalClick();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard may be unavailable in restricted contexts; still confirm feedback
    }
    setCopiedUrl(type);
    window.setTimeout(() => setCopiedUrl(null), 2200);
  };

  return (
    <AnimatePresence>
      {dossier && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1917]/60 p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col bg-[#FAF8F2] border border-[#1A1917]/45 p-1.5 monograph-paper-shadow"
          >
            {/* Signature Inner Terracotta Frame */}
            <div className="flex flex-1 flex-col overflow-hidden border border-[#D95D24]/60 bg-[#FAF8F2]">
              {/* Plate Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#1A1917]/20 px-5 py-4 sm:px-7">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
                    <span>CASE-STUDY PLATE {dossier.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dossier.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dossier.year}</span>
                  </div>
                  <h2
                    id="dossier-modal-title"
                    className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[#1A1917]"
                  >
                    {dossier.number} / {dossier.title}
                  </h2>
                  <p className="mt-0.5 font-serif italic text-base sm:text-lg text-[#5A564E]">
                    {dossier.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onClose();
                  }}
                  aria-label="Close case-study dossier"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#1A1917]/25 text-[#1A1917] transition-colors hover:border-[#D95D24] hover:text-[#D95D24] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Plate Body */}
              <div className="flex-1 overflow-y-auto monograph-scroll px-5 py-5 sm:px-7 sm:py-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left: Plate Artwork + Quantitative Metrics */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <div className="group">
                      <DossierPlateArt slug={dossier.slug} />
                    </div>

                    <div className="border-t border-[#1A1917]/15 pt-3 text-xs text-[#5A564E] space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Client</span>
                        <span className="text-right font-medium text-[#1A1917]">{dossier.client}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em]">Role</span>
                        <span className="text-right text-[#1A1917]">{dossier.role}</span>
                      </div>
                    </div>

                    {/* Quantitative Proof Strip */}
                    <div className="grid grid-cols-3 gap-2 border-y border-[#1A1917]/15 py-3">
                      {dossier.metrics.map((metric) => (
                        <div key={metric.label} className="pr-1">
                          <div className="font-mono text-base sm:text-lg font-semibold tabular-nums text-[#1A1917]">
                            {metric.value}
                          </div>
                          <div className="mt-0.5 font-mono text-[9px] tracking-[0.08em] uppercase text-[#5A564E]">
                            {metric.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Unboxed Tech Stack Specification Line */}
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
                        Technical Stack
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#1A1917]">
                        {dossier.stack.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Right: 3 Interactive Analytical Lenses */}
                  <div className="lg:col-span-7 flex flex-col">
                    <p className="text-sm leading-relaxed text-[#1A1917]/90">
                      {dossier.summary}
                    </p>

                    {/* Lens Selector Tabs */}
                    <div
                      role="tablist"
                      aria-label="Analytical lenses"
                      className="mt-5 grid grid-cols-1 sm:grid-cols-3 border border-[#1A1917]/25 bg-[#F2EDE1]"
                    >
                      {dossier.lenses.map((lens) => {
                        const active = lens.id === activeLensId;
                        return (
                          <button
                            key={lens.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              soundEngine.playMechanicalClick();
                              setActiveLensId(lens.id);
                            }}
                            className={`px-3 py-2.5 text-left font-mono text-[10px] tracking-[0.09em] uppercase transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#1A1917] text-[#FAF8F2]'
                                : 'text-[#5A564E] hover:bg-[#FAF8F2]/60 hover:text-[#1A1917]'
                            }`}
                          >
                            <span className={active ? 'text-[#D95D24]' : 'text-[#5A564E]'}>
                              {lens.roman}.
                            </span>{' '}
                            {lens.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Lens Content */}
                    {dossier.lenses
                      .filter((l) => l.id === activeLensId)
                      .map((lens) => (
                        <div
                          key={lens.id}
                          role="tabpanel"
                          className="mt-4 flex-1 border border-[#1A1917]/15 bg-[#F7F4EC] p-4 sm:p-5"
                        >
                          <h3 className="font-serif italic text-xl leading-snug text-[#1A1917]">
                            {lens.headline}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#5A564E]">
                            {lens.narrative}
                          </p>

                          <dl className="mt-4 divide-y divide-[#1A1917]/12 border-t border-[#1A1917]/15">
                            {lens.specifications.map((spec) => (
                              <div
                                key={spec.label}
                                className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 py-2.5 text-xs"
                              >
                                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5A564E]">
                                  {spec.label}
                                </dt>
                                <dd className="font-medium text-[#1A1917] sm:text-right">
                                  {spec.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}

                    {/* Action Bar */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleCopyReference('live', dossier.liveUrl)}
                          className="inline-flex items-center gap-1.5 bg-[#1A1917] px-4 py-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#FAF8F2] transition-colors hover:bg-[#D95D24] whitespace-nowrap cursor-pointer"
                        >
                          {copiedUrl === 'live' ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>DEMO LINK COPIED</span>
                            </>
                          ) : (
                            <>
                              <span>LAUNCH LIVE DEMO</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyReference('source', dossier.sourceUrl)}
                          className="inline-flex items-center gap-1.5 border border-[#1A1917]/35 px-4 py-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#1A1917] transition-colors hover:border-[#D95D24] hover:text-[#D95D24] whitespace-nowrap cursor-pointer"
                        >
                          {copiedUrl === 'source' ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>REPO LINK COPIED</span>
                            </>
                          ) : (
                            <>
                              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>VIEW SOURCE</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          onCommissionProject(dossier.title);
                        }}
                        className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#D95D24] underline underline-offset-4 hover:text-[#1A1917] whitespace-nowrap cursor-pointer"
                      >
                        COMMISSION SIMILAR WORK →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
