'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, ArrowUpRight, Lock } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  BUDGET_BRACKETS,
  COMMISSION_SERVICES,
  STUDIO_PROFILE,
  type BudgetBracket,
  type CommissionServiceId,
  type Locale,
} from '@/lib/monograph-data';
import {
  COMMISSION_LIMITS,
  generateReferenceId,
  validateCommissionSlip,
} from '@/lib/statistics';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { MarginNote } from './MarginNote';
import { soundEngine } from '@/lib/sound-engine';

interface ActCommissionProps {
  locale: Locale;
  marginNotesOn: boolean;
  prefillProject?: string | null;
  onOpenLedger: () => void;
}

interface LoggedSlip {
  referenceId: string;
  name: string;
  email: string;
  services: CommissionServiceId[];
  budget: BudgetBracket;
  brief: string;
  timestamp: string;
}

const STUDIO_EMAIL = STUDIO_PROFILE.email;

function formatWitaTime(date: Date): string {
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

export function ActCommission({
  locale,
  marginNotesOn,
  prefillProject,
  onOpenLedger,
}: ActCommissionProps) {
  const [studioClock, setStudioClock] = useState<string>('--:--:--');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [services, setServices] = useState<CommissionServiceId[]>(['uiux-cro']);
  const [budget, setBudget] = useState<BudgetBracket | ''>('$7K – $15K');
  const [brief, setBrief] = useState(
    prefillProject
      ? `Commission inquiry inspired by ${prefillProject}: `
      : ''
  );
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'email' | 'services' | 'budget' | 'brief', string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loggedSlip, setLoggedSlip] = useState<LoggedSlip | null>(null);

  useEffect(() => {
    const tick = () => setStudioClock(formatWitaTime(new Date()));
    const initTimer = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  const handleCopyEmail = async () => {
    soundEngine.playMechanicalClick();
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
    } catch {
      // Safe fallback
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2400);
  };

  const toggleService = (id: CommissionServiceId) => {
    soundEngine.playMechanicalClick();
    setServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setErrors((prev) => ({ ...prev, services: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validation = validateCommissionSlip({
      name,
      email,
      services,
      budget,
      brief,
    });

    if (!validation.valid) {
      soundEngine.playMechanicalClick();
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    const now = new Date();
    const safeName = name.trim().slice(0, COMMISSION_LIMITS.nameMax);
    const safeEmail = email.trim().slice(0, COMMISSION_LIMITS.emailMax);
    const safeBrief = brief.trim().slice(0, COMMISSION_LIMITS.briefMax);
    const safeServices = [...services].slice(0, COMMISSION_LIMITS.servicesMax);
    const referenceId = generateReferenceId(now, `${safeName}|${safeEmail}`);
    const docPath = `commissions/${referenceId}`;

    try {
      await setDoc(doc(db, 'commissions', referenceId), {
        referenceId,
        name: safeName,
        email: safeEmail,
        services: safeServices,
        budget: budget as BudgetBracket,
        brief: safeBrief,
        locale,
        status: 'new',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      soundEngine.playInkStamp();
      setLoggedSlip({
        referenceId,
        name: safeName,
        email: safeEmail,
        services: safeServices,
        budget: budget as BudgetBracket,
        brief: safeBrief,
        timestamp: `${formatWitaTime(now)} WITA`,
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      } catch {
        setSubmitError(
          locale === 'en'
            ? `Unable to reach the studio archive right now. Please retry or email ${STUDIO_EMAIL} directly.`
            : `Belum dapat terhubung ke arsip studio saat ini. Silakan coba lagi atau kirim email langsung ke ${STUDIO_EMAIL}.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    soundEngine.playMechanicalClick();
    setLoggedSlip(null);
    setName('');
    setEmail('');
    setServices(['uiux-cro']);
    setBudget('$7K – $15K');
    setBrief('');
    setErrors({});
  };

  const getServiceLabel = (id: CommissionServiceId) => {
    const found = COMMISSION_SERVICES.find((s) => s.id === id);
    if (!found) return id;
    return locale === 'en' ? found.en : found.idLabel;
  };

  return (
    <section
      id="act-commission"
      aria-labelledby="commission-heading"
      className="relative pt-16 sm:pt-22 lg:pt-26 pb-12"
    >
      {/* Header */}
      <div
        data-margin-anchor="commission-header"
        className="border-b border-[#1C1B19]/[0.14] pb-8"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
          {locale === 'en'
            ? 'ACT 04 · STUDIO COMMISSION SLIP'
            : 'ACT 04 · LEMBAR KOMISI STUDIO'}
        </p>
        <h2
          id="commission-heading"
          className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#1C1B19]"
        >
          {locale === 'en'
            ? 'Initiate a Digital Product or Advisory Commission'
            : 'Mulai Komisi Produk Digital atau Konsultasi'}
        </h2>
      </div>

      {/* Main 2-Column Commission Slip Grid */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Studio Availability, Clock, Direct Email & Margin Note */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-7">
          <div className="space-y-6">
            <div className="border border-[#1C1B19]/[0.15] bg-[#FAF8F3] p-5">
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#9A7B4F]">
                {locale === 'en'
                  ? 'OPEN FOR Q2–Q4 2026 COMMISSIONS'
                  : 'TERBUKA UNTUK KOMISI Q2–Q4 2026'}
              </div>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#5C5852]">
                {locale === 'en'
                  ? 'Partnering directly with founders, product leaders, and agencies on high-impact web flagships, configurators, and executive BI platforms.'
                  : 'Bermitra langsung dengan founder, product leader, dan agensi untuk flagship web, konfigurator produk, dan platform BI eksekutif.'}
              </p>
            </div>

            <div className="flex items-baseline justify-between border-b border-[#1C1B19]/[0.14] pb-3.5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]">
                PALU · WITA (UTC+8)
              </span>
              <span className="font-mono text-sm font-medium tabular-nums text-[#1C1B19]">
                {studioClock}
              </span>
            </div>

            <div className="border-b border-[#1C1B19]/[0.14] pb-4">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]">
                {locale === 'en' ? 'DIRECT EMAIL' : 'EMAIL LANGSUNG'}
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <span className="font-serif italic text-2xl text-[#1C1B19]">
                  {STUDIO_EMAIL}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 border border-[#1C1B19]/25 bg-[#FAF8F3] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#9A7B4F]" aria-hidden="true" />
                      <span>{locale === 'en' ? 'Copied' : 'Disalin'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{locale === 'en' ? 'Copy Email' : 'Salin Email'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {STUDIO_PROFILE.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#1C1B19] border-b border-transparent pb-0.5 transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="xl:hidden">
            <MarginNote
              visible={marginNotesOn}
              noteId="note-06"
              locale={locale}
            />
          </div>
        </div>

        {/* Right: Studio Order Card Form or Archived Reference Receipt */}
        <div className="lg:col-span-7">
          {loggedSlip ? (
            <motion.div
              data-testid="commission-receipt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="relative border border-[#1C1B19]/25 bg-[#FAF8F3] p-6 sm:p-8 editorial-card-shadow"
            >
              {/* Crisp Brass Architectural Stamp */}
              <div className="sm:absolute sm:top-6 sm:right-6 mb-5 sm:mb-0 inline-block -rotate-3 border-2 border-[#9A7B4F] px-3.5 py-2 text-center">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
                  COMMISSION LOGGED
                </div>
                <div className="mt-0.5 font-mono text-[10px] tabular-nums tracking-[0.12em] text-[#1C1B19]">
                  REF {loggedSlip.referenceId}
                </div>
              </div>

              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9A7B4F]">
                {locale === 'en' ? 'ARCHIVED RECEIPT' : 'TANDA TERIMA ARSIP'}
              </p>
              <h3 className="mt-2 font-serif italic text-3xl text-[#1C1B19]">
                {locale === 'en'
                  ? `Thank you, ${loggedSlip.name}.`
                  : `Terima kasih, ${loggedSlip.name}.`}
              </h3>
              <p className="mt-2 max-w-md font-sans text-sm leading-relaxed text-[#5C5852]">
                {locale === 'en'
                  ? `Your commission slip is recorded under reference ${loggedSlip.referenceId}. Expect a tailored scope memo at ${loggedSlip.email} within 24 hours.`
                  : `Lembar komisi Anda tercatat dengan referensi ${loggedSlip.referenceId}. Memo cakupan proyek akan dikirim ke ${loggedSlip.email} dalam 24 jam.`}
              </p>

              <dl className="mt-6 divide-y divide-[#1C1B19]/[0.12] border-y border-[#1C1B19]/[0.15] text-xs">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                    Reference ID
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#9A7B4F]">
                    {loggedSlip.referenceId}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                    {locale === 'en' ? 'Services' : 'Layanan'}
                  </dt>
                  <dd className="text-right text-[#1C1B19]">
                    {loggedSlip.services.map(getServiceLabel).join(' · ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                    {locale === 'en' ? 'Budget Bracket' : 'Estimasi Anggaran'}
                  </dt>
                  <dd className="font-mono tabular-nums text-[#1C1B19]">
                    {loggedSlip.budget}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                    Logged
                  </dt>
                  <dd className="font-mono tabular-nums text-[#1C1B19]">
                    {loggedSlip.timestamp}
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleReset}
                  className="border border-[#1C1B19] px-4 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                >
                  {locale === 'en'
                    ? 'Submit Another Commission'
                    : 'Buat Lembar Komisi Baru'}
                </button>
              </div>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-[#1C1B19]/[0.18] bg-[#FAF8F3] p-6 sm:p-8 editorial-card-shadow space-y-6"
            >
              {/* Step 1: Select Services */}
              <fieldset>
                <legend className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]">
                  01 · {locale === 'en' ? 'SELECT DISCIPLINE' : 'PILIH LAYANAN'}
                </legend>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {COMMISSION_SERVICES.map((svc) => {
                    const active = services.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleService(svc.id)}
                        className={`px-3.5 py-2.5 text-left font-mono text-[10.5px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#9A7B4F] bg-[#9A7B4F]/12 text-[#1C1B19] font-medium'
                            : 'border-[#1C1B19]/20 bg-transparent text-[#5C5852] hover:border-[#1C1B19]/60 hover:text-[#1C1B19]'
                        }`}
                      >
                        <span className={active ? 'text-[#9A7B4F] mr-1.5' : 'mr-1.5'}>
                          {active ? '■' : '□'}
                        </span>
                        {locale === 'en' ? svc.en : svc.idLabel}
                      </button>
                    );
                  })}
                </div>
                {errors.services && (
                  <p role="alert" className="mt-1.5 text-xs text-[#9E2A2B]">
                    {errors.services}
                  </p>
                )}
              </fieldset>

              {/* Step 2: Select Estimated Budget */}
              <fieldset>
                <legend className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]">
                  02 · {locale === 'en' ? 'ESTIMATED BUDGET' : 'ESTIMASI ANGGARAN'}
                </legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BUDGET_BRACKETS.map((tier) => {
                    const active = budget === tier;
                    return (
                      <button
                        key={tier}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          setBudget(tier);
                          setErrors((prev) => ({ ...prev, budget: undefined }));
                        }}
                        className={`px-1.5 py-2 text-center font-mono text-[9.5px] uppercase tracking-[0.04em] tabular-nums border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F5F2EA]'
                            : 'border-[#1C1B19]/20 bg-transparent text-[#5C5852] hover:border-[#9A7B4F] hover:text-[#1C1B19]'
                        }`}
                      >
                        {tier}
                      </button>
                    );
                  })}
                </div>
                {errors.budget && (
                  <p role="alert" className="mt-1.5 text-xs text-[#9E2A2B]">
                    {errors.budget}
                  </p>
                )}
              </fieldset>

              {/* Step 3: Contact & Project Brief */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="slip-name"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]"
                  >
                    {locale === 'en' ? 'Name / Organization' : 'Nama / Organisasi'}
                  </label>
                  <input
                    id="slip-name"
                    type="text"
                    maxLength={COMMISSION_LIMITS.nameMax}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="e.g. Clara Lind · Nord Labs"
                    className="mt-1.5 w-full border-b border-[#1C1B19]/30 bg-transparent py-2 text-sm text-[#1C1B19] placeholder:text-[#5C5852]/55 focus:border-[#9A7B4F] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-[#9E2A2B]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="slip-email"
                    className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]"
                  >
                    {locale === 'en' ? 'Work Email' : 'Email Kerja'}
                  </label>
                  <input
                    id="slip-email"
                    type="email"
                    maxLength={COMMISSION_LIMITS.emailMax}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="name@company.com"
                    className="mt-1.5 w-full border-b border-[#1C1B19]/30 bg-transparent py-2 text-sm text-[#1C1B19] placeholder:text-[#5C5852]/55 focus:border-[#9A7B4F] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-[#9E2A2B]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="slip-brief"
                  className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5C5852]"
                >
                  {locale === 'en'
                    ? 'Project Details & Target Timeline'
                    : 'Detail Proyek & Target Waktu'}
                </label>
                <textarea
                  id="slip-brief"
                  rows={3}
                  maxLength={COMMISSION_LIMITS.briefMax}
                  value={brief}
                  onChange={(e) => {
                    setBrief(e.target.value);
                    if (errors.brief) setErrors((p) => ({ ...p, brief: undefined }));
                  }}
                  placeholder={
                    locale === 'en'
                      ? 'Outline product goals, deliverables, and desired launch window...'
                      : 'Jelaskan tujuan produk, deliverables, dan jadwal peluncuran yang diinginkan...'
                  }
                  className="mt-1.5 w-full resize-none border-b border-[#1C1B19]/30 bg-transparent py-2 text-sm leading-relaxed text-[#1C1B19] placeholder:text-[#5C5852]/55 focus:border-[#9A7B4F] focus:outline-none"
                />
                {errors.brief && (
                  <p role="alert" className="mt-1 text-xs text-[#9E2A2B]">
                    {errors.brief}
                  </p>
                )}
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="border border-[#9E2A2B]/30 bg-[#9E2A2B]/5 px-3.5 py-2.5 text-xs text-[#9E2A2B]"
                >
                  {submitError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                  {locale === 'en'
                    ? 'ARCHIVED PERMANENTLY · INSTANT REFERENCE'
                    : 'TERSIMPAN PERMANEN · REFERENSI INSTAN'}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#1C1B19] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  {submitting
                    ? locale === 'en'
                      ? 'LOGGING TO ARCHIVE...'
                      : 'MENYIMPAN ARSIP...'
                    : locale === 'en'
                      ? 'ISSUE COMMISSION SLIP'
                      : 'KIRIM LEMBAR KOMISI'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Editorial Colophon Closing Footer */}
      <footer className="mt-20 border-t border-[#1C1B19]/[0.16] pt-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 text-xs text-[#5C5852]">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
              COLOPHON
            </div>
            <p className="mt-2 leading-relaxed">
              {locale === 'en'
                ? 'Set in Cormorant Garamond, Plus Jakarta Sans, and JetBrains Mono with tabular numerals on a warm cotton-paper canvas (#F5F2EA).'
                : 'Disusun dengan Cormorant Garamond, Plus Jakarta Sans, dan JetBrains Mono tabular-nums di atas kanvas kertas katun hangat (#F5F2EA).'}
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
              EDITION
            </div>
            <p className="mt-2 leading-relaxed">
              Monograph Vol. 01 · Edition 2026
              <br />
              Palu, Central Sulawesi · Global Commissions
            </p>
          </div>
          <div className="sm:text-right flex flex-col justify-between gap-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A7B4F]">
              ARCHIVE RIGHTS &amp; NAVIGATION
            </div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#5C5852]">
              ← / → CHAPTERS · ESC INDEX/INTRO · M NOTES
            </p>
            <div className="flex flex-wrap items-center sm:justify-end gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onOpenLedger();
                }}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852] transition-colors hover:text-[#9A7B4F] cursor-pointer"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>[ STUDIO LEDGER ]</span>
              </button>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#1C1B19]">
                © 2026 YUSUF
              </p>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}
