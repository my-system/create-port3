import type { ChapterId, Locale } from './monograph-data';

export type ShowcaseSceneId =
  | 'intro-open'
  | 'intro-showreel'
  | 'chapter-index'
  | 'chapter-plates'
  | 'chapter-practice'
  | 'chapter-commission'
  | 'finale-close';

export type ShowcaseStatus = 'idle' | 'playing' | 'paused' | 'completed';

export type ShowcaseSpeed = 1 | 1.5;

export interface ShowcaseScene {
  id: ShowcaseSceneId;
  index: number;
  code: string;
  chapterId: ChapterId | null;
  durationMs: number;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
}

export interface ShowcaseTimelineState {
  status: ShowcaseStatus;
  sceneIndex: number;
  sceneElapsedMs: number;
  speed: ShowcaseSpeed;
}

export interface ShowcaseBeatDirective {
  sceneId: ShowcaseSceneId;
  chapterId: ChapterId | null;
  /** 0..1 normalized progress within the active scene */
  localProgress: number;
  /** Desired vertical scroll depth (0..1) inside the active chapter */
  scrollRatio: number;
  /** Synthetic 3D bottom-right paper-corner peel lift (0..1) before auto page-turn */
  peelProgress: number;
  /** Whether the intro book should auto-trigger opening */
  triggerIntroOpen: boolean;
  /** Whether the 10-second Brand Showreel Premiere theater should be open */
  showShowreelPremiere: boolean;
  /** Remaining whole seconds (10 -> 0) during the 10s showreel premiere */
  showreelRemainingSec: number;
  /** Index (0..3) to highlight on CH. 01 Table of Contents preview card */
  tocPreviewIndex: number;
  /** Exhibition plate index to display inside the 2-Page Book Spread modal during CH. 02 */
  activePlateIndex: number | null;
  /** Whether architectural margin notes should be spotlighted on desktop */
  marginNotesHighlight: boolean;
  /** Whether the reversed book-closing video finale should be active */
  showClosingFinale: boolean;
  /** Whether the reversed closing video has settled onto the closed linen cover for closing typography */
  closingCoverReady: boolean;
}

export const SHOWREEL_PREMIERE_DURATION_MS = 10000;

export const SHOWCASE_SCENES: readonly ShowcaseScene[] = [
  {
    id: 'intro-open',
    index: 0,
    code: '01 / 07',
    chapterId: null,
    durationMs: 5800,
    title: {
      en: 'Opening the Monograph',
      id: 'Membuka Monograf',
    },
    subtitle: {
      en: 'Charcoal linen cover glides open onto warm cotton paper',
      id: 'Sampul linen terbuka halus menuju kertas katun hangat',
    },
  },
  {
    id: 'intro-showreel',
    index: 1,
    code: '02 / 07',
    chapterId: 'index',
    durationMs: SHOWREEL_PREMIERE_DURATION_MS,
    title: {
      en: '10s Brand Showreel Premiere',
      id: 'Cuplikan Showreel 10 Detik',
    },
    subtitle: {
      en: 'Ten-second opening highlight from Yusuf’s studio showreel',
      id: 'Sorotan pembuka 10 detik dari showreel studio Yusuf',
    },
  },
  {
    id: 'chapter-index',
    index: 2,
    code: '03 / 07',
    chapterId: 'index',
    durationMs: 5200,
    title: {
      en: 'Ch. 01 · Index & Table of Contents',
      id: 'Bab 01 · Indeks & Daftar Isi',
    },
    subtitle: {
      en: 'Editorial title page, interactive contents, and first paper-corner turn',
      id: 'Halaman judul editorial, daftar isi interaktif, dan lipatan kertas pertama',
    },
  },
  {
    id: 'chapter-plates',
    index: 3,
    code: '04 / 07',
    chapterId: 'plates',
    durationMs: 9800,
    title: {
      en: 'Ch. 02 · Flagship Plates & Book Spreads',
      id: 'Bab 02 · Karya Utama & Bentang Buku',
    },
    subtitle: {
      en: '8 flagship reels, 2-page interactive spreads, and 10 specialist works',
      id: '8 karya utama, bentang buku 2 halaman, dan 10 arsip spesialis',
    },
  },
  {
    id: 'chapter-practice',
    index: 4,
    code: '05 / 07',
    chapterId: 'practice',
    durationMs: 5600,
    title: {
      en: 'Ch. 03 · Practice & Studio Showreel',
      id: 'Bab 03 · Praktik & Showreel Studio',
    },
    subtitle: {
      en: 'Three disciplines, studio portrait, 30s reel, and methodology',
      id: 'Tiga disiplin, potret studio, showreel 30 detik, dan metodologi',
    },
  },
  {
    id: 'chapter-commission',
    index: 5,
    code: '06 / 07',
    chapterId: 'commission',
    durationMs: 4200,
    title: {
      en: 'Ch. 04 · Commission & Availability',
      id: 'Bab 04 · Komisi & Ketersediaan',
    },
    subtitle: {
      en: 'Bespoke project inquiry slip & studio ledger colophon',
      id: 'Formulir komisi proyek & kolofon jadwal studio',
    },
  },
  {
    id: 'finale-close',
    index: 6,
    code: '07 / 07',
    chapterId: null,
    durationMs: 6400,
    title: {
      en: 'Closing the Monograph',
      id: 'Menutup Monograf',
    },
    subtitle: {
      en: 'Reversed book-closing cinema settling back onto sunlit travertine',
      id: 'Animasi buku menutup kembali ke atas meja travertine',
    },
  },
] as const;

export const TOTAL_SHOWCASE_DURATION_MS = SHOWCASE_SCENES.reduce(
  (sum, scene) => sum + scene.durationMs,
  0
);

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function createInitialShowcaseState(
  autoPlay = false,
  speed: ShowcaseSpeed = 1
): ShowcaseTimelineState {
  return {
    status: autoPlay ? 'playing' : 'idle',
    sceneIndex: 0,
    sceneElapsedMs: 0,
    speed,
  };
}

export function computeOverallShowcaseProgress(
  state: ShowcaseTimelineState
): number {
  if (state.status === 'idle') return 0;
  if (state.status === 'completed') return 1;

  const clampedIdx = Math.max(
    0,
    Math.min(SHOWCASE_SCENES.length - 1, state.sceneIndex)
  );
  let elapsed = 0;
  for (let i = 0; i < clampedIdx; i++) {
    elapsed += SHOWCASE_SCENES[i].durationMs;
  }
  const activeDuration = SHOWCASE_SCENES[clampedIdx].durationMs;
  elapsed += Math.max(0, Math.min(activeDuration, state.sceneElapsedMs));

  return clamp01(elapsed / TOTAL_SHOWCASE_DURATION_MS);
}

export function advanceShowcaseTimeline(
  state: ShowcaseTimelineState,
  dtMs: number
): {
  state: ShowcaseTimelineState;
  sceneChanged: boolean;
  justCompleted: boolean;
} {
  if (state.status !== 'playing') {
    return { state, sceneChanged: false, justCompleted: false };
  }

  const safeDt = Math.max(0, Math.min(1000, dtMs)) * state.speed;
  const activeScene =
    SHOWCASE_SCENES[state.sceneIndex] ?? SHOWCASE_SCENES[0];
  const nextElapsed = state.sceneElapsedMs + safeDt;

  if (nextElapsed < activeScene.durationMs) {
    return {
      state: {
        ...state,
        sceneElapsedMs: nextElapsed,
      },
      sceneChanged: false,
      justCompleted: false,
    };
  }

  if (state.sceneIndex < SHOWCASE_SCENES.length - 1) {
    return {
      state: {
        ...state,
        sceneIndex: state.sceneIndex + 1,
        sceneElapsedMs: 0,
      },
      sceneChanged: true,
      justCompleted: false,
    };
  }

  return {
    state: {
      ...state,
      status: 'completed',
      sceneIndex: SHOWCASE_SCENES.length - 1,
      sceneElapsedMs: activeScene.durationMs,
    },
    sceneChanged: false,
    justCompleted: true,
  };
}

export function jumpShowcaseScene(
  state: ShowcaseTimelineState,
  targetSceneIndex: number
): ShowcaseTimelineState {
  const clamped = Math.max(
    0,
    Math.min(SHOWCASE_SCENES.length - 1, targetSceneIndex)
  );
  return {
    ...state,
    status: state.status === 'completed' ? 'playing' : state.status,
    sceneIndex: clamped,
    sceneElapsedMs: 0,
  };
}

/**
 * Evaluates exact choreographed visual directives for any point in the
 * 7-scene Monograph Showcase animation.
 */
export function evaluateShowcaseBeat(
  state: ShowcaseTimelineState
): ShowcaseBeatDirective {
  const scene =
    SHOWCASE_SCENES[
      Math.max(0, Math.min(SHOWCASE_SCENES.length - 1, state.sceneIndex))
    ] ?? SHOWCASE_SCENES[0];
  const localProgress =
    state.status === 'completed'
      ? 1
      : clamp01(state.sceneElapsedMs / scene.durationMs);

  // Scene 01: Closed book rests briefly on travertine desk, then auto-opens seamlessly
  if (scene.id === 'intro-open') {
    return {
      sceneId: scene.id,
      chapterId: null,
      localProgress,
      scrollRatio: 0,
      peelProgress: 0,
      triggerIntroOpen: localProgress >= 0.16,
      showShowreelPremiere: false,
      showreelRemainingSec: 0,
      tocPreviewIndex: 0,
      activePlateIndex: null,
      marginNotesHighlight: false,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 02: 10-second Brand Showreel Premiere right after opening onto cotton paper
  if (scene.id === 'intro-showreel') {
    const remainingMs = Math.max(0, scene.durationMs - state.sceneElapsedMs);
    return {
      sceneId: scene.id,
      chapterId: 'index',
      localProgress,
      scrollRatio: 0,
      peelProgress: 0,
      triggerIntroOpen: false,
      showShowreelPremiere: true,
      showreelRemainingSec: Math.ceil(remainingMs / 1000),
      tocPreviewIndex: 0,
      activePlateIndex: null,
      marginNotesHighlight: false,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 03: CH. 01 Index — cycle interactive TOC preview, spotlight margin notes, scroll & peel corner
  if (scene.id === 'chapter-index') {
    const tocPreviewIndex = Math.min(3, Math.floor(localProgress * 5.2));
    const scrollRatio =
      localProgress < 0.25
        ? 0
        : localProgress < 0.78
          ? easeInOutCubic((localProgress - 0.25) / 0.53)
          : 1;
    const peelProgress =
      localProgress >= 0.79
        ? easeInOutCubic((localProgress - 0.79) / 0.21)
        : 0;

    return {
      sceneId: scene.id,
      chapterId: 'index',
      localProgress,
      scrollRatio,
      peelProgress,
      triggerIntroOpen: false,
      showShowreelPremiere: false,
      showreelRemainingSec: 0,
      tocPreviewIndex,
      activePlateIndex: null,
      marginNotesHighlight: localProgress >= 0.18 && localProgress <= 0.68,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 04: CH. 02 Selected Works — glide plates, open 2-Page Spread (Plate 01 -> Plate 02), glide Archive, peel corner
  if (scene.id === 'chapter-plates') {
    let scrollRatio = 0;
    let activePlateIndex: number | null = null;

    if (localProgress < 0.22) {
      scrollRatio = easeInOutCubic(localProgress / 0.22) * 0.24;
    } else if (localProgress < 0.44) {
      scrollRatio = 0.24;
      activePlateIndex = 0;
    } else if (localProgress < 0.64) {
      scrollRatio = 0.24;
      activePlateIndex = 1;
    } else if (localProgress < 0.88) {
      scrollRatio = 0.24 + easeInOutCubic((localProgress - 0.64) / 0.24) * 0.76;
    } else {
      scrollRatio = 1;
    }

    const peelProgress =
      localProgress >= 0.88
        ? easeInOutCubic((localProgress - 0.88) / 0.12)
        : 0;

    return {
      sceneId: scene.id,
      chapterId: 'plates',
      localProgress,
      scrollRatio,
      peelProgress,
      triggerIntroOpen: false,
      showShowreelPremiere: false,
      showreelRemainingSec: 0,
      tocPreviewIndex: 0,
      activePlateIndex,
      marginNotesHighlight: false,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 05: CH. 03 Practice & Showreel — scroll smoothly across disciplines, portrait & 30s reel, then peel
  if (scene.id === 'chapter-practice') {
    const scrollRatio =
      localProgress < 0.12
        ? 0
        : localProgress < 0.8
          ? easeInOutCubic((localProgress - 0.12) / 0.68)
          : 1;
    const peelProgress =
      localProgress >= 0.81
        ? easeInOutCubic((localProgress - 0.81) / 0.19)
        : 0;

    return {
      sceneId: scene.id,
      chapterId: 'practice',
      localProgress,
      scrollRatio,
      peelProgress,
      triggerIntroOpen: false,
      showShowreelPremiere: false,
      showreelRemainingSec: 0,
      tocPreviewIndex: 0,
      activePlateIndex: null,
      marginNotesHighlight: localProgress >= 0.1 && localProgress <= 0.55,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 06: CH. 04 Commission Slip — glide cleanly down to the colophon
  if (scene.id === 'chapter-commission') {
    const scrollRatio =
      localProgress < 0.14
        ? 0
        : localProgress < 0.86
          ? easeInOutCubic((localProgress - 0.14) / 0.72)
          : 1;

    return {
      sceneId: scene.id,
      chapterId: 'commission',
      localProgress,
      scrollRatio,
      peelProgress: 0,
      triggerIntroOpen: false,
      showShowreelPremiere: false,
      showreelRemainingSec: 0,
      tocPreviewIndex: 0,
      activePlateIndex: null,
      marginNotesHighlight: false,
      showClosingFinale: false,
      closingCoverReady: false,
    };
  }

  // Scene 07: Reversed Book-Closing Cinema Finale -> closed linen cover typography reveals at 82%+
  return {
    sceneId: 'finale-close',
    chapterId: null,
    localProgress,
    scrollRatio: 1,
    peelProgress: 0,
    triggerIntroOpen: false,
    showShowreelPremiere: false,
    showreelRemainingSec: 0,
    tocPreviewIndex: 0,
    activePlateIndex: null,
    marginNotesHighlight: false,
    showClosingFinale: true,
    closingCoverReady: state.status === 'completed' || localProgress >= 0.82,
  };
}
