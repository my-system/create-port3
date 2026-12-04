'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  X,
  ArrowRight,
} from 'lucide-react';
import { MEDIA_ASSETS, type Locale } from '@/lib/monograph-data';
import {
  SHOWCASE_SCENES,
  computeOverallShowcaseProgress,
  type ShowcaseTimelineState,
} from '@/lib/showcase-director';
import { soundEngine } from '@/lib/sound-engine';

interface ShowcaseDirectorOverlayProps {
  timeline: ShowcaseTimelineState;
  showClosingFinale: boolean;
  closingCoverReady: boolean;
  soundEnabled: boolean;
  locale: Locale;
  onTogglePause: () => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onJumpScene: (sceneIndex: number) => void;
  onToggleSpeed: () => void;
  onReplay: () => void;
  onExit: () => void;
}

const BOOK_CLOSE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Full-screen Reversed Book-Closing Cinema Finale:
 * Mirrors IntroMonograph in reverse—starts on sunlit cotton paper, plays the pre-reversed
 * 1080p book-closing video back onto the travertine desk, seamlessly hands off to the live
 * swaying botanical shadow loop, and prints new closing typography onto the closed linen cover.
 */
function ReversedBookClosingFinale({
  isCompleted,
  isPaused,
  closingCoverReady,
  speed,
  soundEnabled,
  locale,
  onReplay,
  onExit,
}: {
  isCompleted: boolean;
  isPaused: boolean;
  closingCoverReady: boolean;
  speed: number;
  soundEnabled: boolean;
  locale: Locale;
  onReplay: () => void;
  onExit: () => void;
}) {
  const closeVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoEnded, setVideoEnded] = useState(false);

  useEffect(() => {
    const video = closeVideoRef.current;
    if (!video) return;

    video.playbackRate = speed;
    video.muted = !soundEnabled;

    if (isPaused) {
      video.pause();
      return;
    }

    if (!videoEnded) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          video.muted = true;
          video.play().catch(() => {
            setVideoEnded(true);
          });
        });
      }
    }
  }, [isPaused, speed, soundEnabled, videoEnded]);

  const showClosingCoverCopy = isCompleted || closingCoverReady || videoEnded;

  return (
    <motion.div
      key="showcase-book-closing-finale"
      data-testid="showcase-closing-finale"
      data-completed={isCompleted ? 'true' : 'false'}
      data-cover-ready={showClosingCoverCopy ? 'true' : 'false'}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: BOOK_CLOSE_EASE }}
      className="no-print fixed inset-0 z-[55] h-screen w-screen overflow-hidden bg-[#E5DEC9]"
    >
      {/* Resting Travertine & Closed Linen Book Poster Frame (exact pixel match with IntroMonograph) */}
      <Image
        src={MEDIA_ASSETS.startFrame}
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        referrerPolicy="no-referrer"
        className="pointer-events-none object-cover object-center"
      />

      {/* Live Swaying Botanical Shadows on Closed Charcoal-Linen Book once Reversed Closing Finishes */}
      <video
        src={MEDIA_ASSETS.introIdle}
        poster={MEDIA_ASSETS.startFrame}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          videoEnded || isCompleted ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Pre-Reversed 1080p Book-Closing Video: Cotton Paper -> Book Physically Folding Shut -> Travertine Desk */}
      <video
        ref={closeVideoRef}
        src={MEDIA_ASSETS.outroClose}
        playsInline
        preload="auto"
        onEnded={() => setVideoEnded(true)}
        onError={() => setVideoEnded(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          videoEnded ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* New Closing Book Cover Typography aligned precisely to the Closed Charcoal-Linen Cover Footprint */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: showClosingCoverCopy ? 1 : 0,
          y: showClosingCoverCopy ? 0 : 8,
        }}
        transition={{ duration: 0.7, ease: BOOK_CLOSE_EASE }}
        className={`absolute inset-0 z-10 flex items-center justify-center ${
          showClosingCoverCopy ? '' : 'pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playPaperRustle();
            onExit();
          }}
          aria-label={
            locale === 'en'
              ? 'Click closed book to explore Yusuf Monograph'
              : 'Klik buku untuk menjelajahi Monograf Yusuf'
          }
          className="group flex h-[64vh] w-[280px] sm:w-[320px] md:w-[360px] cursor-pointer flex-col items-center justify-center px-6 text-center select-none focus-visible:outline-2 focus-visible:outline-[#C9AA71]"
        >
          <span className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#C9AA71]">
            {locale === 'en'
              ? 'FIN · MONOGRAPH VOL. 01'
              : 'TAMAT · MONOGRAF VOL. 01'}
          </span>

          <span className="mt-7 block font-serif text-[32px] sm:text-[36px] font-medium leading-none tracking-[0.16em] text-[#F5F2EA] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
            {locale === 'en' ? 'THANK YOU' : 'TERIMA KASIH'}
          </span>

          <span className="mt-3.5 block font-serif italic text-[14px] leading-snug tracking-[0.02em] text-[#D8D3C8]">
            {locale === 'en'
              ? 'Yusuf, S.Stat · 18 Curated Works · 2026'
              : 'Yusuf, S.Stat · 18 Karya Kurasi · 2026'}
          </span>

          <span className="mt-8 h-px w-10 bg-[#C9AA71]/55 transition-all duration-300 group-hover:w-16 group-hover:bg-[#C9AA71]" />

          <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8D3C8]/80">
            {locale === 'en'
              ? 'AVAILABLE FOR COMMISSION · Q2–Q4 2026'
              : 'TERSEDIA UNTUK KOMISI · Q2–Q4 2026'}
          </span>

          <span className="intro-cta-blink mt-4 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#C9AA71] transition-colors group-hover:text-[#F5F2EA]">
            {locale === 'en'
              ? '[ CLICK BOOK TO EXPLORE ]'
              : '[ KLIK BUKU UNTUK JELAJAHI ]'}
          </span>
        </button>

        {/* Closing Travertine Desk Margin Actions (mirroring IntroMonograph's bottom margin alignment) */}
        <div className="fixed bottom-7 left-1/2 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2.5 px-4">
          <button
            type="button"
            data-testid="showcase-replay-button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playPaperRustle();
              onReplay();
            }}
            className="inline-flex items-center gap-2 border border-[#1C1B19] bg-[#1C1B19] px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#F5F2EA] transition-colors duration-200 hover:border-[#9A7B4F] hover:bg-[#9A7B4F] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {locale === 'en' ? 'REPLAY SHOWCASE' : 'PUTAR ULANG SHOWCASE'}
            </span>
          </button>

          <button
            type="button"
            data-testid="showcase-explore-button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playMechanicalClick();
              onExit();
            }}
            className="inline-flex items-center gap-2 border border-[#1C1B19]/35 bg-[#F5F2EA]/88 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.15em] text-[#1C1B19] transition-colors duration-200 hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
          >
            <span>
              {locale === 'en' ? 'EXPLORE MONOGRAPH' : 'JELAJAHI MONOGRAF'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Unobtrusive Editorial Showcase Director HUD + Reversed Book-Closing Cinema Finale.
 */
export function ShowcaseDirectorOverlay({
  timeline,
  showClosingFinale,
  closingCoverReady,
  soundEnabled,
  locale,
  onTogglePause,
  onPrevScene,
  onNextScene,
  onJumpScene,
  onToggleSpeed,
  onReplay,
  onExit,
}: ShowcaseDirectorOverlayProps) {
  const isActive = timeline.status !== 'idle';
  const isPlaying = timeline.status === 'playing';
  const isPaused = timeline.status === 'paused';
  const isCompleted = timeline.status === 'completed';
  const activeScene =
    SHOWCASE_SCENES[timeline.sceneIndex] ?? SHOWCASE_SCENES[0];
  const overallProgress = computeOverallShowcaseProgress(timeline);

  return (
    <>
      {/* Reversed Book-Closing Cinema Finale */}
      <AnimatePresence>
        {isActive && showClosingFinale && (
          <ReversedBookClosingFinale
            isCompleted={isCompleted}
            isPaused={isPaused}
            closingCoverReady={closingCoverReady}
            speed={timeline.speed}
            soundEnabled={soundEnabled}
            locale={locale}
            onReplay={onReplay}
            onExit={onExit}
          />
        )}
      </AnimatePresence>

      {/* Showcase Director Timeline Bar — hidden during active playback for an unobstructed cinema run; surfaces only when paused */}
      <AnimatePresence>
        {isPaused && (
          <motion.aside
            key="showcase-director-bar"
            data-testid="showcase-director-bar"
            data-status={timeline.status}
            data-scene={activeScene.id}
            data-speed={String(timeline.speed)}
            aria-label={
              locale === 'en'
                ? 'Monograph showcase animation controls'
                : 'Kontrol animasi showcase monograf'
            }
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: BOOK_CLOSE_EASE }}
            className="no-print fixed bottom-9 left-1/2 z-[60] w-[calc(100%-24px)] max-w-[780px] -translate-x-1/2 border border-[#1C1B19]/25 bg-[#FAF8F3]/95 backdrop-blur-sm editorial-card-shadow"
          >
            {/* Continuous 7-Scene Brass Progress Timeline */}
            <div
              role="progressbar"
              aria-label={
                locale === 'en'
                  ? 'Showcase animation timeline progress'
                  : 'Progres lini masa animasi showcase'
              }
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(overallProgress * 100)}
              className="relative h-[3px] w-full overflow-hidden bg-[#1C1B19]/[0.09]"
            >
              <div
                className="h-full w-full origin-left bg-[#9A7B4F] transition-transform duration-150 ease-linear"
                style={{ transform: `scaleX(${overallProgress})` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-4">
              {/* Left: Current Scene Editorial Readout */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums">
                  <span className="font-semibold text-[#9A7B4F] shrink-0">
                    SHOWCASE
                  </span>
                  <span aria-hidden="true" className="text-[#1C1B19]/30">
                    ·
                  </span>
                  <span className="text-[#5C5852] shrink-0">
                    {activeScene.code}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline text-[#1C1B19]/30"
                  >
                    ·
                  </span>
                  <span className="truncate font-medium text-[#1C1B19]">
                    {activeScene.title[locale]}
                  </span>
                </div>

                {/* Clickable 7-Scene Markers */}
                <div className="mt-1.5 hidden sm:flex items-center gap-1.5">
                  {SHOWCASE_SCENES.map((scene) => {
                    const isCurrent = scene.index === timeline.sceneIndex;
                    const isPast = scene.index < timeline.sceneIndex;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playMechanicalClick();
                          onJumpScene(scene.index);
                        }}
                        aria-label={`${scene.code}: ${scene.title[locale]}`}
                        title={scene.title[locale]}
                        className={`h-1 flex-1 transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#9A7B4F]'
                            : isPast
                              ? 'bg-[#1C1B19]/45 hover:bg-[#9A7B4F]'
                              : 'bg-[#1C1B19]/12 hover:bg-[#1C1B19]/35'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right: Transport Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onPrevScene();
                  }}
                  disabled={timeline.sceneIndex === 0}
                  aria-label={
                    locale === 'en' ? 'Previous scene' : 'Adegan sebelumnya'
                  }
                  className="inline-flex h-7 w-7 items-center justify-center border border-[#1C1B19]/20 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="showcase-play-pause"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onTogglePause();
                  }}
                  aria-label={
                    isPlaying
                      ? locale === 'en'
                        ? 'Pause showcase'
                        : 'Jeda showcase'
                      : locale === 'en'
                        ? 'Resume showcase'
                        : 'Lanjutkan showcase'
                  }
                  className="inline-flex h-7 items-center gap-1.5 bg-[#1C1B19] px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F5F2EA] transition-colors hover:bg-[#9A7B4F] whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>{locale === 'en' ? 'PAUSE' : 'JEDA'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>{locale === 'en' ? 'PLAY' : 'PUTAR'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onNextScene();
                  }}
                  disabled={timeline.sceneIndex >= SHOWCASE_SCENES.length - 1}
                  aria-label={
                    locale === 'en' ? 'Next scene' : 'Adegan berikutnya'
                  }
                  className="inline-flex h-7 w-7 items-center justify-center border border-[#1C1B19]/20 text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  data-testid="showcase-speed-toggle"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onToggleSpeed();
                  }}
                  aria-label={
                    locale === 'en'
                      ? 'Toggle showcase playback speed'
                      : 'Ubah kecepatan animasi showcase'
                  }
                  className="inline-flex h-7 items-center justify-center border border-[#1C1B19]/20 px-2 font-mono text-[10px] tabular-nums uppercase tracking-[0.1em] text-[#1C1B19] transition-colors hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap cursor-pointer"
                >
                  {timeline.speed === 1 ? '1.0×' : '1.5×'}
                </button>

                <button
                  type="button"
                  data-testid="showcase-exit-button"
                  onClick={() => {
                    soundEngine.playMechanicalClick();
                    onExit();
                  }}
                  aria-label={
                    locale === 'en'
                      ? 'Exit showcase mode'
                      : 'Keluar dari mode showcase'
                  }
                  className="inline-flex h-7 items-center gap-1 border border-[#1C1B19]/20 px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C5852] transition-colors hover:border-[#9A7B4F] hover:text-[#1C1B19] whitespace-nowrap cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {locale === 'en' ? 'EXIT' : 'KELUAR'}
                  </span>
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
