'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { MEDIA_ASSETS, type Locale } from '@/lib/monograph-data';
import { evaluateVideoRevealPhase } from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';

interface IntroMonographProps {
  soundEnabled: boolean;
  locale?: Locale;
  autoOpenTrigger?: boolean;
  onStartShowcase?: () => void;
  onRevealContent: () => void;
  onComplete: () => void;
}

type IntroPhase = 'standby' | 'opening' | 'handoff' | 'dissolving';

/**
 * Cinema-grade seamless book-opening controller:
 * 1. standby: 100% clean travertine desk + centered book cover typography only.
 * 2. opening (0.0s -> 4.15s): Cover ink fades in 220ms; book opens and camera glides into cotton paper.
 * 3. handoff (4.15s -> 5.4s): Layer drops behind editorial content (z-10, pointer-events-none)
 *    so Running Header & Hero typography print directly onto the live sunlit cotton paper video!
 * 4. dissolving (5.4s -> video end): Ultra-silky 1.1s visual crossfade onto the pixel-matched
 *    static cotton paper canvas while the piano melody fades gently to natural completion.
 */
export function IntroMonograph({
  soundEnabled,
  locale = 'en',
  autoOpenTrigger = false,
  onStartShowcase,
  onRevealContent,
  onComplete,
}: IntroMonographProps) {
  const [phase, setPhase] = useState<IntroPhase>('standby');
  const idleVideoRef = useRef<HTMLVideoElement | null>(null);
  const openVideoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const handoffDoneRef = useRef(false);
  const dissolveDoneRef = useRef(false);
  const completedRef = useRef(false);
  const fallbackTimersRef = useRef<number[]>([]);

  const clearCleanup = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    for (const id of fallbackTimersRef.current) {
      window.clearTimeout(id);
    }
    fallbackTimersRef.current = [];
  };

  const triggerHandoff = () => {
    if (handoffDoneRef.current) return;
    handoffDoneRef.current = true;
    setPhase('handoff');
    onRevealContent();
  };

  const triggerDissolve = () => {
    if (dissolveDoneRef.current) return;
    dissolveDoneRef.current = true;
    triggerHandoff();
    setPhase('dissolving');
  };

  const finishCompletely = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    triggerDissolve();
    clearCleanup();
    onComplete();
  };

  useEffect(() => {
    return () => {
      clearCleanup();
    };
  }, []);

  const startFrameAccurateSync = (video: HTMLVideoElement) => {
    const tick = () => {
      if (completedRef.current) return;

      const currentTime = video.currentTime;
      const duration = video.duration;
      const syncState = evaluateVideoRevealPhase(currentTime, duration);

      if (syncState === 'handoff') {
        triggerHandoff();
      } else if (syncState === 'dissolving') {
        triggerDissolve();
      }

      // Gently taper piano volume during the final 0.9s so audio never cuts abruptly
      if (Number.isFinite(duration) && duration > 1.5 && !video.muted) {
        const remaining = duration - currentTime;
        if (remaining < 0.9 && remaining > 0) {
          video.volume = Math.max(0, Math.min(1, remaining / 0.9));
        }
      }

      if (!video.ended) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleOpenBook = () => {
    if (phase !== 'standby') return;
    if (soundEnabled) {
      soundEngine.unlock();
    }
    setPhase('opening');

    const idleVideo = idleVideoRef.current;
    const openVideo = openVideoRef.current;

    if (idleVideo) {
      idleVideo.pause();
    }

    if (openVideo) {
      openVideo.currentTime = 0;
      openVideo.volume = soundEnabled ? 1 : 0;
      openVideo.muted = !soundEnabled;

      const playPromise = openVideo.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            startFrameAccurateSync(openVideo);
          })
          .catch(() => {
            openVideo.muted = true;
            openVideo
              .play()
              .then(() => {
                startFrameAccurateSync(openVideo);
              })
              .catch(() => {
                finishCompletely();
              });
          });
      } else {
        startFrameAccurateSync(openVideo);
      }

      // Fallback safety net if a restricted browser never advances video playback
      fallbackTimersRef.current.push(
        window.setTimeout(() => {
          triggerHandoff();
        }, 4350)
      );
      fallbackTimersRef.current.push(
        window.setTimeout(() => {
          triggerDissolve();
        }, 5650)
      );
      fallbackTimersRef.current.push(
        window.setTimeout(() => {
          finishCompletely();
        }, 8800)
      );
    } else {
      finishCompletely();
    }
  };

  // Programmatic auto-open trigger for full Monograph Showcase Mode
  useEffect(() => {
    if (!autoOpenTrigger || phase !== 'standby') return;
    const timer = window.setTimeout(() => {
      handleOpenBook();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTrigger, phase]);

  // Keyboard support during intro: Enter/Space/ArrowRight opens book; Esc skips opening animation to main view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (phase === 'standby') {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleOpenBook();
        }
      } else if (phase === 'opening' && e.key === 'Escape') {
        e.preventDefault();
        finishCompletely();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, soundEnabled]);

  const isBehindContent = phase === 'handoff' || phase === 'dissolving';

  return (
    <motion.div
      data-testid="intro-monograph"
      data-phase={phase}
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'dissolving' ? 0 : 1 }}
      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 h-screen w-screen overflow-hidden ${
        isBehindContent
          ? 'z-10 pointer-events-none bg-transparent'
          : 'z-50 bg-[#E5DEC9]'
      }`}
    >
      {/* Poster frame guarantees 0ms black flash before idle video decodes */}
      <Image
        src={MEDIA_ASSETS.startFrame}
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        referrerPolicy="no-referrer"
        className={`pointer-events-none object-cover object-center ${
          isBehindContent ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Video 1: Smooth botanical shadows swaying across closed charcoal linen book */}
      <video
        ref={idleVideoRef}
        src={MEDIA_ASSETS.introIdle}
        poster={MEDIA_ASSETS.startFrame}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center ${
          isBehindContent ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Video 2: Book opening transition gliding onto warm cotton paper with piano audio */}
      <video
        ref={openVideoRef}
        src={MEDIA_ASSETS.introOpen}
        playsInline
        preload="auto"
        onEnded={finishCompletely}
        onError={() => {
          if (phase !== 'standby') finishCompletely();
        }}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${
          phase === 'standby' ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Clean Desk Cover Typography Overlay (fades smoothly in 220ms on click) */}
      <motion.div
        animate={{
          opacity: phase === 'standby' ? 1 : 0,
          y: phase === 'standby' ? 0 : -6,
        }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`absolute inset-0 z-10 flex items-center justify-center ${
          phase !== 'standby' ? 'pointer-events-none' : ''
        }`}
      >
        <button
          type="button"
          onClick={handleOpenBook}
          aria-label="Click book to open Yusuf Monograph"
          className="group flex h-[64vh] w-[280px] sm:w-[320px] md:w-[360px] cursor-pointer flex-col items-center justify-center px-6 text-center select-none focus-visible:outline-2 focus-visible:outline-[#C9AA71]"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9AA71]">
            MONOGRAPH VOL. 01
          </span>

          <span className="mt-7 block font-serif text-[36px] font-medium leading-none tracking-[0.18em] text-[#F5F2EA] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
            YUSUF
          </span>

          <span className="mt-3.5 block font-serif italic text-[14px] leading-snug tracking-[0.02em] text-[#D8D3C8]">
            UI/UX Designer · Frontend Developer · Data Analyst
          </span>

          <span className="mt-9 h-px w-10 bg-[#C9AA71]/55 transition-all duration-300 group-hover:w-16 group-hover:bg-[#C9AA71]" />

          <span className="intro-cta-blink mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#C9AA71] transition-colors group-hover:text-[#F5F2EA]">
            [ CLICK BOOK TO OPEN ]
          </span>
        </button>

        {/* Whisper-quiet Full Showcase Animation Trigger anchored cleanly along the lower desk margin */}
        {onStartShowcase && !autoOpenTrigger && (
          <button
            type="button"
            data-testid="intro-play-showcase-button"
            onClick={(e) => {
              e.stopPropagation();
              if (soundEnabled) {
                soundEngine.unlock();
              }
              soundEngine.playMechanicalClick();
              onStartShowcase();
            }}
            className="fixed bottom-7 left-1/2 -translate-x-1/2 border border-[#1C1B19]/30 bg-[#F5F2EA]/85 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1C1B19] backdrop-blur-xs transition-colors duration-200 hover:border-[#9A7B4F] hover:bg-[#1C1B19] hover:text-[#F5F2EA] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
          >
            {locale === 'en'
              ? '▶ PLAY FULL SHOWCASE'
              : '▶ PUTAR SHOWCASE LENGKAP'}
          </button>
        )}
      </motion.div>

      {/* Whisper-quiet Skip button visible ONLY while opening animation is in flight */}
      {phase === 'opening' && (
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.72 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.5 }}
          onClick={finishCompletely}
          className="fixed right-6 bottom-6 z-20 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#1C1B19] bg-[#F5F2EA]/75 border border-[#1C1B19]/20 px-3 py-1.5 cursor-pointer"
        >
          SKIP →
        </motion.button>
      )}
    </motion.div>
  );
}
