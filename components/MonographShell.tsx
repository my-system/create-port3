'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CHAPTERS,
  EXHIBITION_PLATES,
  MEDIA_ASSETS,
  type ChapterId,
  type ExhibitionPlate,
  type Locale,
} from '@/lib/monograph-data';
import {
  computeChapterFlipDirection,
  computePaginatedBookProgress,
  getAdjacentPlateIndex,
  resolveAmbientSoundscapeState,
  resolveMonographKeyAction,
  resolveSectionTarget,
  type ChapterProgressSegment,
} from '@/lib/statistics';
import { soundEngine } from '@/lib/sound-engine';
import { FirebaseErrorBoundary } from './FirebaseErrorBoundary';
import { IntroMonograph } from './IntroMonograph';
import { RunningHeader } from './RunningHeader';
import { ViewportProgressBar } from './ViewportProgressBar';
import { MarginNotesOverlay } from './MarginNotesOverlay';
import { ChapterPageFlip } from './ChapterPageFlip';
import { ActHero } from './ActHero';
import { ActPlates } from './ActPlates';
import { ActPractice } from './ActPractice';
import { ActCommission } from './ActCommission';
import { PlateSpreadModal } from './PlateSpreadModal';
import { CvPrintModal } from './CvPrintModal';
import { StudioLedgerDrawer } from './StudioLedgerDrawer';

interface MonographShellProps {
  initialAutostart?: boolean;
  initialLocale?: Locale;
}

const SOUND_STORAGE_KEY = 'yusuf_monograph_sound_v1';

const CHAPTER_ORDER: readonly ChapterId[] = CHAPTERS.map((ch) => ch.id);

export function MonographShell({
  initialAutostart = false,
  initialLocale = 'en',
}: MonographShellProps) {
  const [showIntro, setShowIntro] = useState<boolean>(!initialAutostart);
  const [contentRevealed, setContentRevealed] = useState<boolean>(initialAutostart);
  const [activeChapter, setActiveChapter] = useState<ChapterId>('index');
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [chapterSegments, setChapterSegments] = useState<ChapterProgressSegment[]>(
    () =>
      CHAPTERS.map((ch, idx) => ({
        id: ch.id,
        progress: 0,
        status: idx === 0 ? 'active' : 'upcoming',
      }))
  );
  const [marginNotesOn, setMarginNotesOn] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [activePlate, setActivePlate] = useState<ExhibitionPlate | null>(null);
  const [cvOpen, setCvOpen] = useState<boolean>(false);
  const [ledgerOpen, setLedgerOpen] = useState<boolean>(false);
  const [commissionPrefill, setCommissionPrefill] = useState<string | null>(null);
  const monographStageRef = useRef<HTMLDivElement | null>(null);
  const pendingSubAnchorRef = useRef<string | null>(null);

  // Hydrate persisted sound preference asynchronously (SSR-safe); page refresh always starts at intro
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
        if (storedSound === '0') {
          soundEngine.setEnabled(false);
          setSoundEnabled(false);
        }
      } catch {
        // Ignore storage errors in sandboxed iframes
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Lock page scroll while closed book or opening video is in flight, unlock at 4.15s handoff
  useEffect(() => {
    if (!contentRevealed) {
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.documentElement.style.overflow = '';
      };
    }
    document.documentElement.style.overflow = '';
    return undefined;
  }, [contentRevealed]);

  // Sync 4-chapter paginated book progress dynamically with chapter + vertical scroll depth
  useEffect(() => {
    if (!contentRevealed) return;

    let rafId: number | null = null;

    const measureScroll = () => {
      rafId = null;
      const scrollY = window.scrollY;
      const snapshot = computePaginatedBookProgress(
        activeChapter,
        CHAPTER_ORDER,
        scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight
      );

      setIsScrolled(scrollY > 24);
      setReadingProgress(snapshot.overallProgress);
      setChapterSegments(snapshot.segments);
    };

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(measureScroll);
    };

    scheduleMeasure();
    const postFlipTimer = window.setTimeout(scheduleMeasure, 520);

    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.clearTimeout(postFlipTimer);
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [contentRevealed, activeChapter]);

  // Execute any pending sub-section scroll (e.g. TOC -> Profile inside CH. 03) after chapter flip settles
  useEffect(() => {
    const targetAnchor = pendingSubAnchorRef.current;
    if (!targetAnchor) return;
    pendingSubAnchorRef.current = null;

    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetAnchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 340);

    return () => window.clearTimeout(timer);
  }, [activeChapter]);

  const handleSelectChapter = useCallback(
    (targetChapter: ChapterId, subAnchorId?: string) => {
      if (targetChapter === activeChapter) {
        if (subAnchorId) {
          const el = document.getElementById(subAnchorId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const nextDir = computeChapterFlipDirection(
        activeChapter,
        targetChapter,
        CHAPTER_ORDER
      );
      setFlipDirection(nextDir);
      pendingSubAnchorRef.current = subAnchorId ?? null;
      setActiveChapter(targetChapter);

      if (!subAnchorId) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [activeChapter]
  );

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const resolved = resolveSectionTarget(sectionId);
      handleSelectChapter(resolved.chapterId, resolved.subAnchorId);
    },
    [handleSelectChapter]
  );

  const handleJumpToAnchor = useCallback((anchorId: string) => {
    const target = monographStageRef.current?.querySelector<HTMLElement>(
      `[data-margin-anchor="${anchorId}"]`
    );
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const handleCloseBook = useCallback(() => {
    setActivePlate(null);
    setCvOpen(false);
    setLedgerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setActiveChapter('index');
    setFlipDirection(1);
    setIsScrolled(false);
    setReadingProgress(0);
    setChapterSegments(
      CHAPTERS.map((ch, idx) => ({
        id: ch.id,
        progress: 0,
        status: idx === 0 ? 'active' : 'upcoming',
      }))
    );
    setContentRevealed(false);
    setShowIntro(true);
  }, []);

  // Global Monograph Keyboard Shortcuts: ArrowLeft/ArrowRight & 1-4 flip chapters, Esc returns to Index/Intro, M toggles Margin Notes
  useEffect(() => {
    if (!contentRevealed) return;

    const hasOpenOverlay = Boolean(activePlate || cvOpen || ledgerOpen);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditingInput = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );

      // Allow Esc to blur a focused form field cleanly without leaving the chapter;
      // ignore all other shortcuts while typing in inputs.
      if (isEditingInput) {
        if (e.key === 'Escape' && target) {
          target.blur();
        }
        return;
      }

      const action = resolveMonographKeyAction(e.key, {
        activeChapter,
        chapterOrder: CHAPTER_ORDER,
        hasOpenOverlay,
      });

      if (action.type === 'chapter') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
        }
        soundEngine.playPaperRustle();
        handleSelectChapter(action.target);
      } else if (action.type === 'close-book') {
        e.preventDefault();
        soundEngine.playPaperRustle();
        handleCloseBook();
      } else if (action.type === 'toggle-margin-notes') {
        soundEngine.playMechanicalClick();
        setMarginNotesOn((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    contentRevealed,
    activePlate,
    cvOpen,
    ledgerOpen,
    activeChapter,
    handleSelectChapter,
    handleCloseBook,
  ]);

  const ambientState = resolveAmbientSoundscapeState({
    soundEnabled,
    contentRevealed,
    introActive: showIntro,
    activeChapter,
    readingProgress,
  });

  // Synchronize Architect's Monograph ambient soundscape with open/end/mute lifecycle
  useEffect(() => {
    soundEngine.syncAmbientState(
      ambientState.targetGain,
      ambientState.fadeDurationSec
    );
  }, [ambientState.phase, ambientState.targetGain, ambientState.fadeDurationSec]);

  // Cleanly fade out ambient soundscape on unmount
  useEffect(() => {
    return () => {
      soundEngine.stopAmbient(0.5);
    };
  }, []);

  // Ensure direct-entry sessions (?autostart=1) unlock Web Audio seamlessly on first user gesture
  useEffect(() => {
    if (ambientState.phase !== 'playing') return;

    const handleFirstGesture = () => {
      soundEngine.unlock();
      soundEngine.syncAmbientState(
        ambientState.targetGain,
        ambientState.fadeDurationSec
      );
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [ambientState.phase, ambientState.targetGain, ambientState.fadeDurationSec]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        soundEngine.unlock();
        soundEngine.playMechanicalClick();
      }
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleRevealContent = useCallback(() => {
    setContentRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setContentRevealed(true);
  }, []);

  const handleNavigatePlate = useCallback((direction: 'prev' | 'next') => {
    setActivePlate((current) => {
      if (!current) return null;
      const idx = EXHIBITION_PLATES.findIndex((p) => p.id === current.id);
      const nextIdx = getAdjacentPlateIndex(
        idx >= 0 ? idx : 0,
        EXHIBITION_PLATES.length,
        direction
      );
      return EXHIBITION_PLATES[nextIdx] ?? current;
    });
  }, []);

  const handleCommissionFromSpread = useCallback(
    (plateTitle: string) => {
      setCommissionPrefill(plateTitle);
      setActivePlate(null);
      window.setTimeout(() => {
        handleJumpToSection('act-commission');
      }, 120);
    },
    [handleJumpToSection]
  );

  const activePlateIndex = activePlate
    ? Math.max(
        0,
        EXHIBITION_PLATES.findIndex((p) => p.id === activePlate.id)
      )
    : 0;

  return (
    <FirebaseErrorBoundary>
      <div
        data-testid="monograph-root"
        data-intro={showIntro ? 'active' : 'complete'}
        data-revealed={contentRevealed ? 'true' : 'false'}
        data-locale={locale}
        data-margin-notes={marginNotesOn ? 'on' : 'off'}
        data-sound={soundEnabled ? 'on' : 'off'}
        data-ambient={ambientState.phase}
        className="relative min-h-screen w-full overflow-x-clip bg-[#F5F2EA] text-[#1C1B19]"
      >
        {/* Permanent Post-Video Cotton Paper Backdrop — pixel-matched object-cover crop with Video 2's final frame */}
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${MEDIA_ASSETS.paperBg})`,
          }}
        />
        <div
          aria-hidden="true"
          className="no-print cotton-paper-grain pointer-events-none fixed inset-0 z-0"
        />

        {/* Editorial Monograph Content sits at z-20 so typography draws DIRECTLY onto the live paper at 4.15s */}
        <motion.div
          initial={initialAutostart ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: contentRevealed ? 1 : 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`no-print relative z-20 flex min-h-screen flex-col ${
            contentRevealed ? '' : 'pointer-events-none select-none'
          }`}
        >
          <motion.div
            initial={initialAutostart ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            animate={contentRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 right-0 z-30"
          >
            <RunningHeader
              activeChapter={activeChapter}
              marginNotesOn={marginNotesOn}
              locale={locale}
              scrolled={isScrolled}
              soundEnabled={soundEnabled}
              ambientPhase={ambientState.phase}
              readingProgress={readingProgress}
              chapterSegments={chapterSegments}
              onToggleMarginNotes={() => setMarginNotesOn((prev) => !prev)}
              onToggleLocale={() => setLocale((prev) => (prev === 'en' ? 'id' : 'en'))}
              onToggleSound={handleToggleSound}
              onCloseBook={handleCloseBook}
              onJumpToSection={handleJumpToSection}
            />
          </motion.div>

          <div
            ref={monographStageRef}
            className="relative mx-auto w-full max-w-[1520px] flex-1 pt-[90px] lg:pt-14 pb-10"
          >
            {/* Context-Aware Outer-Margin Brass Annotations + SVG Leader Lines (Desktop xl+) */}
            <MarginNotesOverlay
              visible={marginNotesOn && contentRevealed}
              locale={locale}
              activeChapter={activeChapter}
              stageRef={monographStageRef}
              onJumpToAnchor={handleJumpToAnchor}
            />

            <main className="mx-auto w-full max-w-[1380px] xl:max-w-[980px] 2xl:max-w-[1040px] px-4 sm:px-8 lg:px-12 xl:px-6">
              <ChapterPageFlip
                activeChapter={activeChapter}
                direction={flipDirection}
                locale={locale}
                onSelectChapter={handleSelectChapter}
              >
                {activeChapter === 'index' && (
                  <ActHero
                    locale={locale}
                    marginNotesOn={marginNotesOn}
                    revealed={contentRevealed}
                    onJumpToSection={handleJumpToSection}
                  />
                )}

                {activeChapter === 'plates' && (
                  <ActPlates
                    locale={locale}
                    marginNotesOn={marginNotesOn}
                    onOpenPlate={setActivePlate}
                  />
                )}

                {activeChapter === 'practice' && (
                  <ActPractice
                    locale={locale}
                    marginNotesOn={marginNotesOn}
                    onOpenCv={() => setCvOpen(true)}
                  />
                )}

                {activeChapter === 'commission' && (
                  <ActCommission
                    key={commissionPrefill ?? 'commission-default'}
                    locale={locale}
                    marginNotesOn={marginNotesOn}
                    prefillProject={commissionPrefill}
                    onOpenLedger={() => setLedgerOpen(true)}
                  />
                )}
              </ChapterPageFlip>
            </main>
          </div>

          <ViewportProgressBar
            visible={contentRevealed}
            activeChapter={activeChapter}
            readingProgress={readingProgress}
            locale={locale}
            onSelectChapter={handleSelectChapter}
          />
        </motion.div>

        {/* 2-Page Book Spread Modal for Selected Exhibition Plates */}
        <PlateSpreadModal
          plate={activePlate}
          plateIndex={activePlateIndex}
          totalPlates={EXHIBITION_PLATES.length}
          locale={locale}
          onClose={() => setActivePlate(null)}
          onNavigatePlate={handleNavigatePlate}
          onCommissionSimilar={handleCommissionFromSpread}
        />

        {/* Print-Ready Editorial Monograph CV Modal (A4 Print-to-PDF) */}
        <CvPrintModal
          open={cvOpen}
          locale={locale}
          onClose={() => setCvOpen(false)}
        />

        {/* Private Firestore Studio Commission Ledger Drawer */}
        <StudioLedgerDrawer
          open={ledgerOpen}
          locale={locale}
          onClose={() => setLedgerOpen(false)}
        />

        {/* Clean Closed-Book Intro & Seamless Paper-Level Video Handoff */}
        {showIntro && (
          <IntroMonograph
            soundEnabled={soundEnabled}
            onRevealContent={handleRevealContent}
            onComplete={handleIntroComplete}
          />
        )}
      </div>
    </FirebaseErrorBoundary>
  );
}
