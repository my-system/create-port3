'use client';

import React, { useState } from 'react';
import { Download, Check } from 'lucide-react';
import { CAPABILITY_PILLARS, CAREER_LEDGER } from '@/lib/monograph-data';
import { soundEngine } from '@/lib/sound-engine';

export function FolioStats() {
  const [cvDownloaded, setCvDownloaded] = useState(false);

  const handleDownloadCv = () => {
    soundEngine.playMechanicalClick();
    const cvContent = [
      'YUSUF — CURRICULUM VITAE (MONOGRAPH EDITION 2026)',
      'UI/UX Designer · Creative Frontend Developer · Statistician (B.Stat)',
      'Base: Palu, Indonesia (WITA / UTC+8) · Global B2B Commissions',
      'Contact: hello@yusuf.studio',
      '',
      'CAPABILITIES SPECIFICATION',
      '--------------------------------------------------------------------',
      ...CAPABILITY_PILLARS.map(
        (p) => `${p.number}. ${p.title} (${p.proficiency}%)\n    Tools: ${p.tools.join(', ')}\n    ${p.note}`
      ),
      '',
      'CHRONOLOGICAL MONOGRAPH LEDGER (2020–2026)',
      '--------------------------------------------------------------------',
      ...CAREER_LEDGER.map(
        (entry) =>
          `${entry.period} | ${entry.role} — ${entry.organization} (${entry.location})\n    ${entry.highlights}`
      ),
    ].join('\n');

    try {
      const blob = new Blob([cvContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'Yusuf_Architects_Monograph_CV_2026.txt';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // Safe fallback in restricted sandboxes
    }

    setCvDownloaded(true);
    window.setTimeout(() => setCvDownloaded(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Specification Sheet Header */}
      <div className="flex flex-col gap-3 border-b border-[#1A1917]/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5A564E]">
            TECHNICAL SPECIFICATION SHEET · EDITION 2026
          </p>
          <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1A1917]">
            Capabilities &amp; Career Ledger
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadCv}
          className="inline-flex items-center justify-center gap-2 bg-[#1A1917] px-4 py-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#FAF8F2] transition-colors hover:bg-[#D95D24] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {cvDownloaded ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CV Dispatched</span>
            </>
          ) : (
            <>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Curriculum Vitae</span>
            </>
          )}
        </button>
      </div>

      {/* Two-Column Edward Tufte / Architectural Specification Layout */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-9">
        {/* Left Column: Capabilities Specification Matrix */}
        <section aria-labelledby="capabilities-heading" className="lg:col-span-6 space-y-5">
          <div className="flex items-baseline justify-between border-b border-[#1A1917]/15 pb-2">
            <h2
              id="capabilities-heading"
              className="font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#1A1917]"
            >
              Capabilities Specification Matrix
            </h2>
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
              INDEX 01–03
            </span>
          </div>

          <div className="divide-y divide-[#1A1917]/15">
            {CAPABILITY_PILLARS.map((pillar) => (
              <article key={pillar.number} className="py-4 first:pt-1 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-sans text-base font-semibold tracking-[-0.015em] text-[#1A1917]">
                    <span className="font-mono text-xs text-[#D95D24] mr-2">
                      {pillar.number}.
                    </span>
                    {pillar.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#1A1917]">
                    {pillar.proficiency}%
                  </span>
                </div>

                <p className="mt-1 font-serif italic text-sm text-[#5A564E]">
                  {pillar.subtitle}
                </p>

                {/* Crisp Architectural Hairline Proficiency Bar */}
                <div
                  aria-hidden="true"
                  className="mt-2.5 h-[3px] w-full bg-[#1A1917]/12 overflow-hidden"
                >
                  <div
                    className="h-full bg-[#1A1917] transition-all duration-500"
                    style={{ width: `${pillar.proficiency}%` }}
                  />
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#5A564E]">
                  {pillar.note}
                </p>

                {/* Unboxed clean typographic tool list */}
                <p className="mt-2 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#1A1917]/85">
                  {pillar.tools.join(' · ')}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Right Column: Chronological Monograph Ledger (2020–2026) */}
        <section aria-labelledby="ledger-heading" className="lg:col-span-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-baseline justify-between border-b border-[#1A1917]/15 pb-2">
              <h2
                id="ledger-heading"
                className="font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#1A1917]"
              >
                Chronological Monograph Ledger
              </h2>
              <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E] tabular-nums">
                2020–2026
              </span>
            </div>

            <ol className="divide-y divide-[#1A1917]/15">
              {CAREER_LEDGER.map((entry) => (
                <li
                  key={`${entry.period}-${entry.role}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 py-4 first:pt-3"
                >
                  <div className="sm:col-span-3 font-mono text-[11px] font-semibold tabular-nums text-[#D95D24]">
                    {entry.period}
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-sans text-sm sm:text-[15px] font-semibold text-[#1A1917]">
                      {entry.role}
                    </h3>
                    <div className="mt-0.5 font-mono text-[10px] tracking-[0.08em] uppercase text-[#5A564E]">
                      {entry.organization} · {entry.location}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5A564E]">
                      {entry.highlights}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Quiet Editorial Philosophy Footnote */}
          <blockquote className="border-y border-[#1A1917]/18 py-4">
            <p className="font-serif italic text-lg leading-snug text-[#1A1917]">
              “Good design is as little design as possible — backed by
              verifiable statistical evidence and built to endure.”
            </p>
            <footer className="mt-2 font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E]">
              STUDIO PRINCIPLE · SWISS PRECISION &amp; APPLIED STATISTICS
            </footer>
          </blockquote>
        </section>
      </div>
    </div>
  );
}
