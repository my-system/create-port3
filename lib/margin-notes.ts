import type { ChapterId, Locale } from './monograph-data';

export type MarginSide = 'left' | 'right';

export interface MarginNoteDefinition {
  id: string;
  index: string;
  anchorId: string;
  chapterId: ChapterId;
  side: MarginSide;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
}

export interface AnchorMeasurement {
  id: string;
  side: MarginSide;
  /** Anchor vertical center relative to stage top */
  anchorY: number;
  /** Anchor left edge X relative to stage left */
  anchorLeft: number;
  /** Anchor right edge X relative to stage left */
  anchorRight: number;
}

export interface ComputedMarginPlacement {
  id: string;
  side: MarginSide;
  /** Absolute top coordinate of the note card in px */
  noteTop: number;
  /** Absolute left coordinate of the note card in px */
  noteLeft: number;
  /** Width of the note card in px */
  noteWidth: number;
  /** Anchor dot X coordinate in stage space */
  targetX: number;
  /** Anchor dot Y coordinate in stage space */
  targetY: number;
  /** Leader start X coordinate (at note edge) */
  startX: number;
  /** Leader start Y coordinate (aligned with note top hairline) */
  startY: number;
  /** SVG path string linking note edge to section anchor */
  svgPath: string;
}

export const MARGIN_NOTES_CATALOG: MarginNoteDefinition[] = [
  {
    id: 'note-01',
    index: '01',
    anchorId: 'hero-title',
    chapterId: 'index',
    side: 'left',
    title: {
      en: 'EDITORIAL ENTRY & MEASURE',
      id: 'HIRARKI PEMBUKA',
    },
    body: {
      en: 'High-contrast serif display type establishes executive authority immediately above the fold without decorative clutter.',
      id: 'Tipografi serif kontras tinggi langsung membangun wibawa editorial di layar pertama tanpa ornamen berlebih.',
    },
  },
  {
    id: 'note-02',
    index: '02',
    anchorId: 'hero-toc',
    chapterId: 'index',
    side: 'right',
    title: {
      en: 'ZERO-FRICTION NAVIGATION',
      id: 'NAVIGASI TANPA FRIKSI',
    },
    body: {
      en: 'An interactive table of contents lets B2B decision-makers jump straight to relevant case proof without scroll fatigue.',
      id: 'Daftar isi interaktif memungkinkan pengambil keputusan langsung menuju bukti studi kasus tanpa lelah menggulir.',
    },
  },
  {
    id: 'note-03',
    index: '03',
    anchorId: 'plates-header',
    chapterId: 'plates',
    side: 'left',
    title: {
      en: 'CURATED LIVE DEMOS & SHORT REELS',
      id: 'LIVE DEMO & KLIP RINGAN',
    },
    body: {
      en: 'Eight flagship plates pair live Vercel deployments with lightweight short MP4 clips, backed by a ten-project specialist archive below.',
      id: 'Delapan karya utama memadukan live demo Vercel dengan klip MP4 pendek yang ringan, dilengkapi arsip sepuluh karya spesialis di bawahnya.',
    },
  },
  {
    id: 'note-04',
    index: '04',
    anchorId: 'practice-header',
    chapterId: 'practice',
    side: 'right',
    title: {
      en: 'THREE-DISCIPLINE CONVERGENCE',
      id: 'KONVERGENSI TIGA DISIPLIN',
    },
    body: {
      en: 'Uniting UI/UX, 60fps frontend, and SQL/Python analytics eliminates handoff loss between visual ambition and real telemetry.',
      id: 'Menyatukan UI/UX, frontend 60fps, dan analitik SQL/Python menghilangkan friksi antara desain visual dan telemetri bisnis.',
    },
  },
  {
    id: 'note-05',
    index: '05',
    anchorId: 'profile-anchor',
    chapterId: 'practice',
    side: 'left',
    title: {
      en: 'STATISTICAL RIGOR (B.STAT)',
      id: 'KETEPATAN STATISTIKA',
    },
    body: {
      en: 'Every layout is treated as a measurable instrument—grounded in conversion hypotheses, cohort data, and clean analytical models.',
      id: 'Setiap antarmuka diperlakukan sebagai instrumen terukur—berbasis hipotesis konversi, data kohort, dan model analitik bersih.',
    },
  },
  {
    id: 'note-06',
    index: '06',
    anchorId: 'commission-header',
    chapterId: 'commission',
    side: 'right',
    title: {
      en: 'QUALIFICATION & ARCHIVING',
      id: 'KUALIFIKASI & ARSIP NYATA',
    },
    body: {
      en: 'Structured discipline and budget selectors qualify scope before the first call while persisting every slip directly to Firestore.',
      id: 'Pemilihan disiplin dan anggaran menyaring cakupan proyek sejak awal sambil menyimpan tiap lembar langsung ke Firestore.',
    },
  },
];

/**
 * Pure deterministic layout solver for outer-margin annotations & orthogonal SVG leader lines.
 * Prevents vertical overlap per rail and calculates crisp elbow connectors to each section anchor.
 */
export function computeMarginNoteLayout(
  anchors: AnchorMeasurement[],
  options: {
    stageWidth: number;
    noteWidth?: number;
    edgeInset?: number;
    estimatedNoteHeight?: number;
    minVerticalGap?: number;
    targetOffset?: number;
  }
): ComputedMarginPlacement[] {
  const {
    stageWidth,
    noteWidth = 178,
    edgeInset = 20,
    estimatedNoteHeight = 128,
    minVerticalGap = 24,
    targetOffset = 10,
  } = options;

  if (stageWidth <= 0 || anchors.length === 0) return [];

  const leftItems = anchors
    .filter((a) => a.side === 'left')
    .sort((a, b) => a.anchorY - b.anchorY);
  const rightItems = anchors
    .filter((a) => a.side === 'right')
    .sort((a, b) => a.anchorY - b.anchorY);

  const placeRail = (items: AnchorMeasurement[]): ComputedMarginPlacement[] => {
    let cursorY = 16;
    return items.map((item) => {
      // Align note's top rule (~11px down from card top) smoothly near anchorY, pushing down if needed to prevent overlap
      const desiredTop = Math.max(16, Math.round(item.anchorY - 12));
      const noteTop = Math.max(desiredTop, cursorY);
      cursorY = noteTop + estimatedNoteHeight + minVerticalGap;

      const isLeft = item.side === 'left';
      const noteLeft = isLeft
        ? edgeInset
        : Math.max(edgeInset, Math.round(stageWidth - edgeInset - noteWidth));

      const startX = isLeft ? noteLeft + noteWidth + 8 : noteLeft - 8;
      const startY = noteTop + 11;

      const rawTargetX = isLeft
        ? item.anchorLeft - targetOffset
        : item.anchorRight + targetOffset;
      const targetX = isLeft
        ? Math.max(startX + 14, Math.round(rawTargetX))
        : Math.min(startX - 14, Math.round(rawTargetX));
      const targetY = Math.round(item.anchorY);

      const midX = Math.round((startX + targetX) / 2);
      const svgPath =
        Math.abs(targetY - startY) <= 2
          ? `M ${startX} ${startY} L ${targetX} ${targetY}`
          : `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${targetY} L ${targetX} ${targetY}`;

      return {
        id: item.id,
        side: item.side,
        noteTop,
        noteLeft,
        noteWidth,
        targetX,
        targetY,
        startX,
        startY,
        svgPath,
      };
    });
  };

  return [...placeRail(leftItems), ...placeRail(rightItems)];
}

export function getMarginNoteById(id: string): MarginNoteDefinition | undefined {
  return MARGIN_NOTES_CATALOG.find((item) => item.id === id);
}
