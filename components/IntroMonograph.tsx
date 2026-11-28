'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS } from '@/lib/monograph-data';

interface IntroMonographProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}

type IntroPhase = 'standby' | 'opening' | 'dissolving';

export function IntroMonograph({
  soundEnabled,
  onToggleSound,
  onComplete,
}: IntroMonographProps) {
  const [phase, setPhase] = useState<IntroPhase>('standby');
  const idleVideoRef = useRef<HTMLVideoElement | null>(null);
  const openVideoRef = useRef<HTMLVideoElement | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('dissolving');
    window.setTimeout(() => {
      onComplete();
    }, 520);
  };

  useEffect(() => {
    // Keep video 2 muted state synced if toggled during playback
    if (openVideoRef.current) {
      openVideoRef.current.muted = !soundEnabled;
    }
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const handleOpenMonograph = () => {
    if (phase !== 'standby') return;
    setPhase('opening');

    const idleVideo = idleVideoRef.current;
    const openVideo = openVideoRef.current;

    if (idleVideo) {
      idleVideo.pause();
    }

    if (openVideo) {
      openVideo.currentTime = 0;
      openVideo.muted = !soundEnabled;

      const playPromise = openVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If autoplay with audio was blocked, retry muted; if still blocked, hand off smoothly
          openVideo.muted = true;
          openVideo.play().catch(() => {
            finishIntro();
          });
        });
      }

      // Safety fallback in case a headless browser does not fire onEnded
      fallbackTimerRef.current = window.setTimeout(() => {
        finishIntro();
      }, 9000);
    } else {
      finishIntro();
    }
  };

  const handleTimeUpdate = () => {
    const openVideo = openVideoRef.current;
    if (!openVideo || phase !== 'opening') return;
    const { duration, currentTime } = openVideo;
    // Begin seamless 500ms crossfade onto identical paper-bg.png during the final 500ms
    if (Number.isFinite(duration) && duration > 0 && duration - currentTime <= 0.5) {
      finishIntro();
    }
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (idleVideoRef.current) idleVideoRef.current.pause();
    if (openVideoRef.current) openVideoRef.current.pause();
    finishIntro();
  };

  const handleSoundButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSound();
  };

  return (
    <motion.div
      data-testid="intro-monograph"
      data-phase={phase}
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'dissolving' ? 0 : 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-[#E5DEC9]"
    >
      {/* Static poster backdrop guarantees 0ms black flash before videos decode */}
      <img
        src={MEDIA_ASSETS.startFrame}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Video 1: Looping ambient idle video (swaying leaf shadows on closed charcoal linen book) */}
      <video
        ref={idleVideoRef}
        src={MEDIA_ASSETS.introIdle}
        poster={MEDIA_ASSETS.startFrame}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${
          phase === 'standby' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Video 2: One-shot transition video (book opens + camera glides onto sunlit cream paper with piano audio) */}
      <video
        ref={openVideoRef}
        src={MEDIA_ASSETS.introOpen}
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={finishIntro}
        onError={() => {
          if (phase === 'opening') finishIntro();
        }}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-150 ${
          phase === 'standby' ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Full-stage accessible trigger over the closed book cover */}
      {phase === 'standby' && (
        <button
          type="button"
          onClick={handleOpenMonograph}
          aria-label="Click to open Yusuf's Monograph"
          className="group absolute inset-0 z-10 flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#D95D24]"
        >
          {/* Centered blind-embossed typography aligned to the charcoal linen book cover */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-[220px] sm:w-[270px] flex-col items-center justify-center px-4 py-8 text-center select-none"
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#F4F0E5]/75">
              MONOGRAPH VOL. 03
            </span>

            <span className="mt-8 block font-sans text-3xl sm:text-4xl font-semibold tracking-[0.26em] text-[#F4F0E5]/92 transition-transform duration-300 group-hover:scale-[1.03]">
              YUSUF
            </span>

            <span className="mt-3 block font-serif italic text-base sm:text-lg tracking-[0.04em] text-[#F4F0E5]/82">
              Creative Developer · B.Stat
            </span>

            <span className="mt-10 h-px w-10 bg-[#F4F0E5]/35 transition-all duration-300 group-hover:w-16 group-hover:bg-[#D95D24]" />

            <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#F4F0E5]/90 transition-colors duration-200 group-hover:text-[#F4F0E5]">
              <span>CLICK TO OPEN</span>
              <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </motion.div>
        </button>
      )}

      {/* Discreet Corner HUD Controls */}
      <motion.div
        animate={{ opacity: phase === 'standby' ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className={`absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-6 ${
          phase !== 'standby' ? 'pointer-events-none' : ''
        }`}
      >
        <div className="bg-[#FAF8F2]/80 px-3 py-1.5 backdrop-blur-[2px] border border-[#1A1917]/15">
          <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#1A1917]">
            PALU · GLOBAL · EDITION 2026
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleSoundButton}
            aria-label={soundEnabled ? 'Mute intro audio' : 'Enable intro audio'}
            className="inline-flex items-center gap-1.5 bg-[#FAF8F2]/85 px-3 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] uppercase text-[#1A1917] border border-[#1A1917]/20 backdrop-blur-[2px] transition-colors hover:border-[#D95D24] hover:text-[#D95D24] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>SOUND: {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="bg-[#1A1917] px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase text-[#FAF8F2] transition-colors hover:bg-[#D95D24] whitespace-nowrap shrink-0 cursor-pointer"
          >
            SKIP INTRO
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
