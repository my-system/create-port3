'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, RotateCcw, ArrowDown } from 'lucide-react';
import {
  FOLIO_TABS,
  MEDIA_ASSETS,
  type CaseStudyDossier,
  type FolioId,
} from '@/lib/monograph-data';
import { soundEngine } from '@/lib/sound-engine';
import { IntroMonograph } from './IntroMonograph';
import { IndexTabs } from './IndexTabs';
import { FolioIndex } from './FolioIndex';
import { FolioWorks } from './FolioWorks';
import { FolioLab } from './FolioLab';
import { FolioStats } from './FolioStats';
import { FolioBooking } from './FolioBooking';
import { DossierModal } from './DossierModal';

interface MonographShellProps {
  initialAutostart?: boolean;
  initialFolio?: FolioId;
}

export function MonographShell({
  initialAutostart = false,
  initialFolio = 'index',
}: MonographShellProps) {
  const [showIntro, setShowIntro] = useState<boolean>(!initialAutostart);
  const [entered, setEntered] = useState<boolean>(initialAutostart);
  const [activeFolio, setActiveFolio] = useState<FolioId>(initialFolio);
  const [direction, setDirection] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedDossier, setSelectedDossier] = useState<CaseStudyDossier | null>(null);
  const [commissionPrefill, setCommissionPrefill] = useState<string | null>(null);

  const currentTabIndex = FOLIO_TABS.findIndex((t) => t.id === activeFolio);
  const currentTab = FOLIO_TABS[currentTabIndex] ?? FOLIO_TABS[0];
  const nextTab = FOLIO_TABS[(currentTabIndex + 1) % FOLIO_TABS.length];

  const handleSelectFolio = useCallback(
    (targetId: FolioId) => {
      if (targetId === activeFolio) return;
      const nextIndex = FOLIO_TABS.findIndex((t) => t.id === targetId);
      setDirection(nextIndex >= currentTabIndex ? 1 : -1);
      soundEngine.playPaperRustle();
      setActiveFolio(targetId);
    },
    [activeFolio, currentTabIndex]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.playMechanicalClick();
      }
      return next;
    });
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    // Trigger choreographed ink & paper entrance cleanly after dissolve
    window.requestAnimationFrame(() => {
      setEntered(true);
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    soundEngine.playMechanicalClick();
    setSelectedDossier(null);
    setEntered(false);
    setShowIntro(true);
  }, []);

  const handleCommissionFromDossier = useCallback(
    (projectTitle: string) => {
      setCommissionPrefill(projectTitle);
      setSelectedDossier(null);
      handleSelectFolio('booking');
    },
    [handleSelectFolio]
  );

  // Keyboard shortcuts 1–5 for instantaneous folio switching
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showIntro || selectedDossier) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < FOLIO_TABS.length) {
        handleSelectFolio(FOLIO_TABS[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIntro, selectedDossier, handleSelectFolio]);

  return (
    <div
      data-testid="monograph-root"
      data-folio={activeFolio}
      data-intro={showIntro ? 'active' : 'complete'}
      className="relative min-h-screen lg:h-screen w-full overflow-x-hidden lg:overflow-hidden bg-[#F4F0E5] text-[#1A1917]"
    >
      {/* Persistent Sunlit Archival Cream Paper Canvas (pixel-matched to Video 2 final frame) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${MEDIA_ASSETS.paperBg})`,
        }}
      />

      {/* Gentle Morning Leaf Shadow Breathing Layer (top-left atmospheric depth) */}
      <div
        aria-hidden="true"
        className="monograph-leaf-breathe pointer-events-none fixed -top-12 -left-12 z-0 h-[360px] w-[420px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at 25% 25%, rgba(45, 39, 31, 0.24) 0%, rgba(45, 39, 31, 0.08) 45%, transparent 72%)',
        }}
      />

      {/* Curved Open Book-Spine Depth Shading along Far Left Edge */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: entered ? 1 : 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-y-0 left-0 z-10 w-6 sm:w-9 lg:w-12"
        style={{
          background:
            'linear-gradient(90deg, rgba(35,30,24,0.22) 0%, rgba(35,30,24,0.08) 45%, rgba(255,255,255,0.25) 75%, transparent 100%)',
        }}
      />

      {/* Mobile Compact Horizontal Sticky Tab Rail */}
      <IndexTabs
        variant="mobile"
        activeFolio={activeFolio}
        onSelectFolio={handleSelectFolio}
        entered={entered}
      />

      {/* Main Framed Open Monograph Sheet */}
      <div className="relative z-10 flex min-h-[calc(100vh-54px)] lg:h-screen w-full items-stretch justify-center px-3 py-4 sm:px-6 sm:py-6 lg:pl-14 lg:pr-8 lg:py-7">
        <div className="flex w-full max-w-[1320px] items-stretch">
          {/* Outer Architectural Charcoal Hairline Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.992 }}
            animate={
              entered
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.992 }
            }
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-1 flex-col border border-[#1A1917]/45 bg-[#F4F0E5]/52 p-1.5"
          >
            {/* Inner Burnt-Terracotta Hairline Frame (6px offset) */}
            <div className="flex flex-1 flex-col justify-between overflow-hidden border border-[#D95D24]/65 bg-[#F4F0E5]/40">
              {/* Folio Sheet Viewport */}
              <main className="flex-1 overflow-y-auto monograph-scroll px-5 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-7">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeFolio}
                    initial={{ opacity: 0, y: direction * 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: direction * -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                  >
                    {activeFolio === 'index' && (
                      <FolioIndex
                        onSelectFolio={handleSelectFolio}
                        onOpenDossier={setSelectedDossier}
                      />
                    )}
                    {activeFolio === 'works' && (
                      <FolioWorks onOpenDossier={setSelectedDossier} />
                    )}
                    {activeFolio === 'lab' && <FolioLab />}
                    {activeFolio === 'stats' && <FolioStats />}
                    {activeFolio === 'booking' && (
                      <FolioBooking prefillProject={commissionPrefill} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </main>

              {/* Bottom Archival Footer Rail */}
              <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#1A1917]/22 bg-[#F4F0E5]/75 px-5 py-2.5 sm:px-8 lg:px-10">
                {/* Left: Dynamic Folio Indicator */}
                <div
                  data-testid="footer-folio-label"
                  className="font-mono text-[10px] font-medium tracking-[0.12em] uppercase text-[#1A1917] whitespace-nowrap"
                >
                  {currentTab.title}
                </div>

                {/* Center: Next Folio + Micro-Controls */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <button
                    type="button"
                    onClick={() => handleSelectFolio(nextTab.id)}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[#D95D24] transition-colors hover:text-[#1A1917] whitespace-nowrap cursor-pointer"
                  >
                    <span>Next: {nextTab.number} {nextTab.label}</span>
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>

                  <span aria-hidden="true" className="hidden sm:inline text-[#1A1917]/25">
                    ·
                  </span>

                  <button
                    type="button"
                    onClick={handleReplayIntro}
                    className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E] transition-colors hover:text-[#1A1917] whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Replay Intro</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSound}
                    aria-label={soundEnabled ? 'Mute tactile sound effects' : 'Enable tactile sound effects'}
                    className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] uppercase text-[#5A564E] transition-colors hover:text-[#1A1917] whitespace-nowrap cursor-pointer"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>Audio: {soundEnabled ? 'On' : 'Off'}</span>
                  </button>
                </div>

                {/* Right: Quiet Colophon Copyright */}
                <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#5A564E] whitespace-nowrap">
                  EDITION 2026.1 · ALL RIGHTS RESERVED
                </div>
              </footer>
            </div>
          </motion.div>

          {/* Desktop Right-Edge Staggered Physical Paper Index Tabs */}
          <IndexTabs
            variant="desktop"
            activeFolio={activeFolio}
            onSelectFolio={handleSelectFolio}
            entered={entered}
          />
        </div>
      </div>

      {/* Case-Study Dossier Plate Modal */}
      <DossierModal
        dossier={selectedDossier}
        onClose={() => setSelectedDossier(null)}
        onCommissionProject={handleCommissionFromDossier}
      />

      {/* Seamless 2-Video Cinematic Book-Opening Intro */}
      {showIntro && (
        <IntroMonograph
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onComplete={handleIntroComplete}
        />
      )}
    </div>
  );
}
