'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Film, User } from 'lucide-react';
import { MEDIA_ASSETS, STUDIO_PROFILE, type Locale } from '@/lib/monograph-data';
import { soundEngine } from '@/lib/sound-engine';

interface ShowreelModalProps {
  open: boolean;
  locale: Locale;
  initialReel?: 'showreel' | 'about';
  showcasePremiere?: boolean;
  showcaseRemainingSec?: number;
  soundEnabled?: boolean;
  paused?: boolean;
  onClose: () => void;
}

export function ShowreelModal({
  open,
  locale,
  initialReel = 'showreel',
  showcasePremiere = false,
  showcaseRemainingSec = 0,
  soundEnabled = true,
  paused = false,
  onClose,
}: ShowreelModalProps) {
  const [activeReel, setActiveReel] = useState<'showreel' | 'about'>(initialReel);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const effectiveReel = showcasePremiere ? 'showreel' : activeReel;
  const activeVideoSrc =
    effectiveReel === 'showreel'
      ? MEDIA_ASSETS.showreelVideo
      : MEDIA_ASSETS.aboutIntroVideo;

  useEffect(() => {
    if (!open || showcasePremiere) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, showcasePremiere, onClose]);

  // Ensure reliable autoplay + pause sync during the 10-second Showcase Premiere
  useEffect(() => {
    if (!open) return;
    const video = videoRef.current;
    if (!video) return;

    if (paused) {
      video.pause();
      return;
    }

    video.muted = !soundEnabled;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback to muted autoplay if browser autoplay policy blocks unmuted playback
        video.muted = true;
        video.play().catch(() => {
          // Ignore secondary playback errors in restricted headless environments
        });
      });
    }
  }, [open, activeVideoSrc, paused, soundEnabled]);

  const formattedRemaining = String(Math.max(0, showcaseRemainingSec)).padStart(
    2,
    '0'
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="showreel-modal-title"
          data-testid="showreel-modal"
          data-premiere={showcasePremiere ? 'true' : 'false'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/72 p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col overflow-hidden border border-[#1C1B19]/40 bg-[#F5F2EA] editorial-card-shadow"
          >
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1B19]/[0.15] px-5 py-3.5 sm:px-7">
              <div className="flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-[0.16em]">
                <span className="font-semibold text-[#9A7B4F]">
                  {showcasePremiere
                    ? locale === 'en'
                      ? 'SHOWREEL PREMIERE'
                      : 'PREMIERE SHOWREEL'
                    : STUDIO_PROFILE.name.toUpperCase()}
                </span>
                <span aria-hidden="true" className="text-[#1C1B19]/30">
                  ·
                </span>
                <span id="showreel-modal-title" className="text-[#1C1B19]">
                  {effectiveReel === 'showreel'
                    ? locale === 'en'
                      ? '30S EDITORIAL SHOWREEL (WITH SOUND)'
                      : 'SHOWREEL EDITORIAL 30 DETIK (BERSUARA)'
                    : locale === 'en'
                      ? 'ABOUT YUSUF — PROFILE INTRO (1080P)'
                      : 'TENTANG YUSUF — INTRO PROFIL (1080P)'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {showcasePremiere && (
                  <span
                    data-testid="showreel-premiere-countdown"
                    className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] tabular-nums text-[#9A7B4F]"
                  >
                    {locale === 'en'
                      ? `CONTINUING IN ${formattedRemaining}S`
                      : `LANJUT DALAM ${formattedRemaining}D`}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onClose();
                  }}
                  aria-label={
                    showcasePremiere
                      ? locale === 'en'
                        ? 'Skip showreel premiere'
                        : 'Lewati premiere showreel'
                      : locale === 'en'
                        ? 'Close showreel theater'
                        : 'Tutup pemutar showreel'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#1C1B19]/25 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 16:9 Cinema Frame */}
            <div className="relative aspect-video w-full bg-[#141312]">
              <video
                ref={videoRef}
                key={activeVideoSrc}
                src={activeVideoSrc}
                poster={MEDIA_ASSETS.coverBanner}
                controls={!showcasePremiere}
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            </div>

            {/* Footer Reel Selector */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1B19]/[0.15] bg-[#FAF8F3] px-5 py-3.5 sm:px-7">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    setActiveReel('showreel');
                  }}
                  className={`inline-flex items-center gap-1.5 border-b pb-0.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    effectiveReel === 'showreel'
                      ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                      : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
                  }`}
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {locale === 'en' ? '01 · 30s Showreel' : '01 · Showreel 30s'}
                  </span>
                </button>

                {!showcasePremiere && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playMechanicalClick();
                      setActiveReel('about');
                    }}
                    className={`inline-flex items-center gap-1.5 border-b pb-0.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      effectiveReel === 'about'
                        ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                        : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {locale === 'en'
                        ? '02 · About Yusuf Intro'
                        : '02 · Intro Profil Yusuf'}
                    </span>
                  </button>
                )}
              </div>

              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                {showcasePremiere
                  ? locale === 'en'
                    ? '10S OPENING HIGHLIGHT · CH. 01 FOLLOWS'
                    : 'CUPLIKAN PEMBUKA 10 DETIK · DILANJUTKAN BAB 01'
                  : `ESC ${locale === 'en' ? 'TO CLOSE' : 'UNTUK TUTUP'}`}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
