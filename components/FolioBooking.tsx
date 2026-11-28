'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Check, ArrowUpRight, Stamp } from 'lucide-react';
import {
  COMMISSION_SCOPES,
  type CommissionScope,
} from '@/lib/monograph-data';
import { validateCommissionForm } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface FolioBookingProps {
  prefillProject?: string | null;
}

interface LoggedCommission {
  referenceId: string;
  name: string;
  email: string;
  scopes: CommissionScope[];
  brief: string;
  loggedAt: string;
}

const STUDIO_EMAIL = 'hello@yusuf.studio';

function formatPaluTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toTimeString().slice(0, 8);
  }
}

export function FolioBooking({ prefillProject }: FolioBookingProps) {
  const [paluTime, setPaluTime] = useState<string>('--:--:--');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Commission form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<CommissionScope[]>([
    'CREATIVE WEB / WEBGL',
  ]);
  const [brief, setBrief] = useState(
    prefillProject ? `Interested in commissioning a system inspired by ${prefillProject}. ` : ''
  );
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'email' | 'scopes' | 'brief', string>>
  >({});
  const [loggedCommission, setLoggedCommission] = useState<LoggedCommission | null>(null);

  useEffect(() => {
    if (prefillProject) {
      setBrief((prev) =>
        prev.trim().length > 0
          ? prev
          : `Interested in commissioning a project inspired by ${prefillProject}. `
      );
    }
  }, [prefillProject]);

  useEffect(() => {
    setPaluTime(formatPaluTime(new Date()));
    const interval = window.setInterval(() => {
      setPaluTime(formatPaluTime(new Date()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleCopyEmail = async () => {
    soundEngine.playMechanicalClick();
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Clipboard fallback for restricted contexts
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2400);
  };

  const toggleScope = (scope: CommissionScope) => {
    soundEngine.playMechanicalClick();
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((item) => item !== scope) : [...prev, scope]
    );
    setErrors((prev) => ({ ...prev, scopes: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCommissionForm({
      name,
      email,
      scopes: selectedScopes,
      brief,
    });

    if (!validation.valid) {
      soundEngine.playMechanicalClick();
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    soundEngine.playInkStamp();

    const now = new Date();
    const refNumber = `MN-2026-${String(now.getMinutes()).padStart(2, '0')}${String(
      now.getSeconds()
    ).padStart(2, '0')}`;

    setLoggedCommission({
      referenceId: refNumber,
      name: name.trim(),
      email: email.trim(),
      scopes: [...selectedScopes],
      brief: brief.trim(),
      loggedAt: `${formatPaluTime(now)} WITA`,
    });
  };

  const handleResetForm = () => {
    soundEngine.playMechanicalClick();
    setLoggedCommission(null);
    setName('');
    setEmail('');
    setSelectedScopes(['CREATIVE WEB / WEBGL']);
    setBrief('');
    setErrors({});
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="border-b border-[#1A1917]/20 pb-4">
        <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5A564E]">
          STUDIO COMMISSION SLIP · COLOPHON
        </p>
        <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#1A1917]">
          Commission &amp; Inquiries
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Availability, Live Studio Clock, Copy Email & Channels */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* Availability Notice (static architectural registration square, no pulsing dot) */}
            <div className="border border-[#1A1917]/20 bg-[#FAF8F2] p-4">
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 h-2 w-2 shrink-0 bg-[#D95D24]"
                />
                <div>
                  <div className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-[#1A1917]">
                    AVAILABLE FOR Q2–Q4 INTERNATIONAL &amp; B2B COMMISSIONS
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5A564E]">
                    Accepting select product design systems, WebGL editorial
                    monographs, and applied statistical BI partnerships.
                  </p>
                </div>
              </div>
            </div>

            {/* Live Studio Local Clock */}
            <div className="flex items-baseline justify-between border-b border-[#1A1917]/15 pb-3">
              <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
                STUDIO LOCAL TIME · PALU (WITA / UTC+8)
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#1A1917]">
                {paluTime}
              </span>
            </div>

            {/* Direct Email & One-Click Copy */}
            <div className="border-b border-[#1A1917]/15 pb-4">
              <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
                DIRECT CORRESPONDENCE
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="font-serif italic text-xl text-[#1A1917]">
                  {STUDIO_EMAIL}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 border border-[#1A1917]/30 bg-[#FAF8F2] px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[#1A1917] transition-colors hover:border-[#D95D24] hover:text-[#D95D24] whitespace-nowrap cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#D95D24]" aria-hidden="true" />
                      <span>Copied to Clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Direct Studio Links */}
            <div>
              <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
                DISPATCH CHANNELS
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-2">
                {[
                  { label: 'GitHub', href: 'https://github.com/yusuf-studio' },
                  { label: 'LinkedIn', href: 'https://linkedin.com/in/yusuf-studio' },
                  { label: 'Instagram', href: 'https://instagram.com/yusuf.studio' },
                ].map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.1em] uppercase text-[#1A1917] border-b border-transparent pb-0.5 transition-colors hover:border-[#D95D24] hover:text-[#D95D24]"
                  >
                    <span>{channel.label}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <p className="font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E]">
            TYPICAL RESPONSE WINDOW: WITHIN 24 BUSINESS HOURS
          </p>
        </div>

        {/* Right Column: Official Commission Slip Form or Stamped Confirmation */}
        <div className="lg:col-span-7">
          {loggedCommission ? (
            <motion.div
              data-testid="commission-confirmation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="relative bg-[#FAF8F2] border border-[#1A1917]/25 p-6 sm:p-8 monograph-paper-shadow"
            >
              {/* Authentic Rotated Burnt-Terracotta Architectural Ink Stamp */}
              <motion.div
                initial={{ opacity: 0, scale: 1.35, rotate: -14 }}
                animate={{ opacity: 1, scale: 1, rotate: -7 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="sm:absolute sm:top-6 sm:right-6 mb-5 sm:mb-0 inline-block border-2 border-[#D95D24] px-3.5 py-2 text-center"
              >
                <div className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase text-[#D95D24]">
                  RECEIVED · FOLIO LOGGED
                </div>
                <div className="mt-0.5 font-mono text-[9px] tracking-[0.14em] uppercase text-[#D95D24]/85 tabular-nums">
                  REF {loggedCommission.referenceId}
                </div>
              </motion.div>

              <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#5A564E]">
                COMMISSION RECEIPT
              </p>
              <h2 className="mt-1.5 font-serif italic text-2xl text-[#1A1917]">
                Thank you, {loggedCommission.name}.
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5A564E]">
                Your commission dossier has been recorded in the 2026 studio
                ledger. A structured scope response will be sent to{' '}
                <span className="text-[#1A1917] font-medium">{loggedCommission.email}</span>.
              </p>

              <dl className="mt-5 divide-y divide-[#1A1917]/15 border-y border-[#1A1917]/18 text-xs">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5A564E]">
                    Logged Timestamp
                  </dt>
                  <dd className="font-mono tabular-nums text-[#1A1917]">
                    {loggedCommission.loggedAt}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5A564E]">
                    Selected Scope
                  </dt>
                  <dd className="text-right font-mono text-[10.5px] text-[#1A1917]">
                    {loggedCommission.scopes.join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#5A564E]">
                    Project Brief
                  </dt>
                  <dd className="mt-1 leading-relaxed text-[#1A1917]">
                    {loggedCommission.brief}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="border border-[#1A1917]/35 px-4 py-2 font-mono text-[10px] tracking-[0.12em] uppercase text-[#1A1917] transition-colors hover:border-[#D95D24] hover:text-[#D95D24] cursor-pointer"
                >
                  Draft Another Commission Slip
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-[#FAF8F2] border border-[#1A1917]/20 p-5 sm:p-6 monograph-paper-shadow space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="commission-name"
                    className="block font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]"
                  >
                    Name / Organization
                  </label>
                  <input
                    id="commission-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g. Elena Vance · Studio Nord"
                    className="mt-1.5 w-full border-b border-[#1A1917]/35 bg-transparent py-2 text-sm text-[#1A1917] placeholder:text-[#5A564E]/55 focus:border-[#D95D24] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-[#B83B18]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="commission-email"
                    className="block font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]"
                  >
                    Email Address
                  </label>
                  <input
                    id="commission-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@organization.com"
                    className="mt-1.5 w-full border-b border-[#1A1917]/35 bg-transparent py-2 text-sm text-[#1A1917] placeholder:text-[#5A564E]/55 focus:border-[#D95D24] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-[#B83B18]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Selectable Tactile Scope Stamps */}
              <fieldset>
                <legend className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]">
                  Commission Scope
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COMMISSION_SCOPES.map((scope) => {
                    const selected = selectedScopes.includes(scope);
                    return (
                      <button
                        key={scope}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleScope(scope)}
                        className={`px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase border transition-colors whitespace-nowrap cursor-pointer ${
                          selected
                            ? 'border-[#D95D24] bg-[#D95D24]/12 text-[#1A1917] font-semibold'
                            : 'border-[#1A1917]/25 bg-transparent text-[#5A564E] hover:border-[#1A1917]/60 hover:text-[#1A1917]'
                        }`}
                      >
                        {selected ? '× ' : '+ '}
                        {scope}
                      </button>
                    );
                  })}
                </div>
                {errors.scopes && (
                  <p role="alert" className="mt-1.5 text-xs text-[#B83B18]">
                    {errors.scopes}
                  </p>
                )}
              </fieldset>

              <div>
                <label
                  htmlFor="commission-brief"
                  className="block font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E]"
                >
                  Project Brief &amp; Timeline
                </label>
                <textarea
                  id="commission-brief"
                  rows={3}
                  value={brief}
                  onChange={(e) => {
                    setBrief(e.target.value);
                    if (errors.brief) setErrors((prev) => ({ ...prev, brief: undefined }));
                  }}
                  placeholder="Share goals, target launch window, and desired deliverables..."
                  className="mt-1.5 w-full resize-none border-b border-[#1A1917]/35 bg-transparent py-2 text-sm leading-relaxed text-[#1A1917] placeholder:text-[#5A564E]/55 focus:border-[#D95D24] focus:outline-none"
                />
                {errors.brief && (
                  <p role="alert" className="mt-1 text-xs text-[#B83B18]">
                    {errors.brief}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-mono text-[9.5px] tracking-[0.1em] uppercase text-[#5A564E]">
                  NDA-FRIENDLY · DIRECT TO YUSUF
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#1A1917] px-5 py-2.5 font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#FAF8F2] transition-colors hover:bg-[#D95D24] whitespace-nowrap cursor-pointer"
                >
                  <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stamp &amp; Dispatch Commission</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
