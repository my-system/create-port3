'use client';

import React from 'react';

interface DossierPlateArtProps {
  slug: string;
  compact?: boolean;
  tall?: boolean;
}

/**
 * Museum-grade architectural & fine-art SVG monograph plates for each Case-Study Dossier.
 * Renders in crisp archival monochrome charcoal ink and reveals subtle burnt-terracotta
 * and warm parchment duotone accents on parent card hover (group-hover).
 */
export function DossierPlateArt({
  slug,
  compact = false,
  tall = false,
}: DossierPlateArtProps) {
  const heightClass = compact
    ? 'h-36 sm:h-40'
    : tall
      ? 'h-56 sm:h-64 lg:h-[268px]'
      : 'h-48 sm:h-56 lg:h-60';

  const figNum =
    slug === 'monolith-ai'
      ? '01'
      : slug === 'waroeng-kopi-sedap'
        ? '02'
        : slug === 'advan-workplus-air'
          ? '03'
          : slug === 'ccve-verification-engine'
            ? '04'
            : slug === 'hyouka-visual-novel'
              ? '05'
              : '06';

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden bg-[#EFEBE0] border border-[#1A1917]/15 transition-colors duration-300 group-hover:bg-[#ECE6D8]`}
    >
      {/* Subtle archival registration crosshairs & scale bar */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2.5 font-mono text-[8.5px] tracking-[0.12em] text-[#5A564E]/80"
      >
        + PLATE {figNum}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2.5 font-mono text-[8px] tracking-[0.1em] text-[#5A564E]/70"
      >
        SCALE 1:50
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2.5 font-mono text-[8.5px] tracking-[0.12em] text-[#5A564E]/80"
      >
        FIG. {figNum}
      </span>

      <div className="h-full w-full p-3 sm:p-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
        {slug === 'monolith-ai' && <MonolithPlate />}
        {slug === 'waroeng-kopi-sedap' && <KopiFluidPlate />}
        {slug === 'advan-workplus-air' && <AdvanExplodedPlate />}
        {slug === 'ccve-verification-engine' && <CcveStatisticalPlate />}
        {slug === 'hyouka-visual-novel' && <HyoukaCinemaPlate />}
        {slug === 'lunara-de-parfum' && <LunaraFlaconPlate />}
      </div>
    </div>
  );
}

function MonolithPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="Monolith AI architectural configurator blueprint plate"
    >
      {/* Fine coordinate drafting grid */}
      <g stroke="#1A1917" strokeOpacity="0.1" strokeWidth="0.6">
        {[40, 80, 120, 160, 200, 240, 280, 320].map((x) => (
          <line key={x} x1={x} y1="16" x2={x} y2="204" />
        ))}
        {[40, 80, 120, 160, 200].map((y) => (
          <line key={y} x1="20" y1={y} x2="340" y2={y} />
        ))}
      </g>

      {/* Isometric architectural monolith prism */}
      <g stroke="#1A1917" strokeWidth="1.15" fill="none">
        {/* Base datum plinth */}
        <polygon
          points="180,186 92,144 180,104 268,144"
          className="fill-[#1A1917]/[0.03] transition-colors duration-300 group-hover:fill-[#D95D24]/[0.07]"
        />
        {/* Left monolithic tower */}
        <polygon points="122,142 122,68 164,48 164,122" fill="#FAF8F2" />
        <polygon points="164,122 164,48 196,63 196,137" fill="#E6E0D2" />
        <polygon points="122,68 154,53 196,63 164,48" fill="#F4F0E5" />
        {/* Floating secondary inference slab */}
        <polygon
          points="192,116 192,80 236,60 236,96"
          className="fill-[#FAF8F2] stroke-[#1A1917] transition-colors duration-300 group-hover:fill-[#D95D24]/15 group-hover:stroke-[#D95D24]"
        />
        <polygon
          points="236,96 236,60 256,70 256,106"
          className="fill-[#E4DEC9] transition-colors duration-300 group-hover:fill-[#D95D24]/25 group-hover:stroke-[#D95D24]"
        />
      </g>

      {/* Signal topology vectors */}
      <g
        strokeWidth="0.9"
        strokeDasharray="3 3"
        className="stroke-[#5A564E] transition-colors duration-300 group-hover:stroke-[#D95D24]"
      >
        <line x1="68" y1="88" x2="122" y2="88" />
        <line x1="256" y1="86" x2="306" y2="86" />
        <line x1="180" y1="186" x2="180" y2="202" />
      </g>

      {/* Precision nodes */}
      <circle cx="68" cy="88" r="2.8" fill="#1A1917" />
      <circle
        cx="306"
        cy="86"
        r="3.2"
        className="fill-[#1A1917] transition-colors duration-300 group-hover:fill-[#D95D24]"
      />
      <rect x="278" y="138" width="52" height="32" fill="#FAF8F2" stroke="#1A1917" strokeWidth="0.8" />
      <line x1="285" y1="149" x2="322" y2="149" stroke="#1A1917" strokeWidth="0.9" />
      <line
        x1="285"
        y1="157"
        x2="314"
        y2="157"
        className="stroke-[#5A564E] transition-colors duration-300 group-hover:stroke-[#D95D24]"
        strokeWidth="1.2"
      />
      <line x1="285" y1="163" x2="306" y2="163" stroke="#5A564E" strokeWidth="0.7" />
    </svg>
  );
}

function KopiFluidPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="Waroeng Kopi Sedap Navier-Stokes fluid aroma contour plate"
    >
      {/* Concentric ceramic vessel plan-section at lower third */}
      <g fill="none" stroke="#1A1917">
        <ellipse cx="180" cy="172" rx="68" ry="18" strokeWidth="1.15" fill="#FAF8F2" />
        <ellipse
          cx="180"
          cy="172"
          rx="54"
          ry="13"
          strokeWidth="0.85"
          className="fill-[#1A1917]/[0.06] transition-colors duration-300 group-hover:fill-[#D95D24]/[0.14]"
        />
        <path d="M248,167 C266,166 266,181 244,180" strokeWidth="1.1" />
      </g>

      {/* Navier-Stokes curl & advection streamlines rising smoothly */}
      <g fill="none" strokeLinecap="round">
        <path
          d="M148,164 C132,134 168,118 152,88 C138,62 172,44 166,22"
          stroke="#1A1917"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        <path
          d="M174,166 C164,132 204,116 188,82 C174,54 206,38 196,18"
          className="stroke-[#1A1917] transition-colors duration-300 group-hover:stroke-[#D95D24]"
          strokeWidth="1.45"
        />
        <path
          d="M198,165 C192,136 228,120 214,88 C202,62 232,48 222,26"
          stroke="#5A564E"
          strokeWidth="0.95"
        />
        <path
          d="M128,158 C110,126 144,104 128,74 C118,56 138,38 144,24"
          stroke="#5A564E"
          strokeWidth="0.7"
          strokeDasharray="3 3"
        />
        <path
          d="M218,158 C236,128 214,108 236,78 C248,62 240,42 252,26"
          stroke="#5A564E"
          strokeWidth="0.7"
          strokeDasharray="3 3"
        />
      </g>

      {/* Vector field velocity ticks */}
      <g stroke="#1A1917" strokeOpacity="0.28" strokeWidth="0.75">
        {[58, 96, 268, 304].map((x) =>
          [48, 86, 124, 162].map((y) => (
            <line key={`${x}-${y}`} x1={x} y1={y} x2={x + 8} y2={y - 5} />
          ))
        )}
      </g>
    </svg>
  );
}

function AdvanExplodedPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="Advan Workplus Air 3D exploded hardware orthographic plate"
    >
      {/* Vertical assembly axis */}
      <line
        x1="180"
        y1="16"
        x2="180"
        y2="204"
        stroke="#5A564E"
        strokeWidth="0.7"
        strokeDasharray="2 4"
      />

      {/* Exploded isometric chassis layers */}
      <g stroke="#1A1917" strokeWidth="1">
        {/* Bottom unibody shell */}
        <polygon points="180,192 92,162 180,134 268,162" fill="#E6E1D4" />
        {/* Thermal vapor chamber & logic board (accent on hover) */}
        <polygon
          points="180,152 104,126 180,102 256,126"
          className="fill-[#FAF8F2] transition-colors duration-300 group-hover:fill-[#D95D24]/15 group-hover:stroke-[#D95D24]"
        />
        <polygon
          points="180,136 144,124 180,113 216,124"
          className="fill-[#1A1917]/10 transition-colors duration-300 group-hover:fill-[#D95D24]/30"
          strokeWidth="0.75"
        />
        {/* Keyboard deck */}
        <polygon points="180,112 94,83 180,56 266,83" fill="#F6F2E8" />
        {/* Top display plane */}
        <polygon points="180,72 104,47 180,24 256,47" fill="#FAF8F2" />
      </g>

      {/* Callout leader annotations */}
      <g stroke="#5A564E" strokeWidth="0.75">
        <polyline points="256,47 288,36 318,36" fill="none" />
        <polyline
          points="256,126 288,126 318,126"
          fill="none"
          className="transition-colors duration-300 group-hover:stroke-[#D95D24]"
        />
        <polyline points="92,162 62,172 38,172" fill="none" />
      </g>
      <text x="292" y="32" className="fill-[#5A564E] font-mono text-[7px]">
        01 DISPLAY
      </text>
      <text
        x="292"
        y="122"
        className="fill-[#1A1917] font-mono text-[7px] transition-colors duration-300 group-hover:fill-[#D95D24]"
      >
        02 LOGIC
      </text>
      <text x="38" y="168" className="fill-[#5A564E] font-mono text-[7px]">
        03 CHASSIS
      </text>
    </svg>
  );
}

function CcveStatisticalPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="CCVE three-layer statistical verification distribution plate"
    >
      {/* Coordinate axes */}
      <line x1="36" y1="176" x2="324" y2="176" stroke="#1A1917" strokeWidth="1" />
      <line x1="36" y1="28" x2="36" y2="176" stroke="#1A1917" strokeWidth="1" />

      {/* Three horizontal verification threshold rails */}
      {[68, 108, 144].map((y) => (
        <line
          key={y}
          x1="36"
          y1={y}
          x2="324"
          y2={y}
          stroke="#1A1917"
          strokeOpacity="0.14"
          strokeWidth="0.7"
          strokeDasharray="3 3"
        />
      ))}

      {/* Confidence band shaded under Gaussian curve */}
      <path
        d="M112,176 C132,168 148,74 176,54 C204,74 220,168 240,176 Z"
        className="fill-[#1A1917]/[0.07] transition-colors duration-300 group-hover:fill-[#D95D24]/[0.16]"
      />

      {/* Primary density curve */}
      <path
        d="M44,175 C84,174 114,166 136,120 C154,82 165,52 176,52 C187,52 198,82 216,120 C238,166 268,174 316,175"
        fill="none"
        stroke="#1A1917"
        strokeWidth="1.35"
      />

      {/* Flagged outlier points beyond 2.5 sigma */}
      <g>
        <circle
          cx="284"
          cy="168"
          r="4"
          className="fill-[#1A1917] transition-colors duration-300 group-hover:fill-[#D95D24]"
        />
        <circle
          cx="298"
          cy="161"
          r="3"
          className="fill-none stroke-[#1A1917] transition-colors duration-300 group-hover:stroke-[#D95D24]"
          strokeWidth="1.1"
        />
        <line
          x1="244"
          y1="38"
          x2="244"
          y2="176"
          className="stroke-[#5A564E] transition-colors duration-300 group-hover:stroke-[#D95D24]"
          strokeWidth="0.9"
          strokeDasharray="4 2"
        />
      </g>

      <text x="249" y="48" className="fill-[#5A564E] font-mono text-[7.5px]">
        q = 0.05 FDR
      </text>
      <text x="44" y="192" className="fill-[#5A564E] font-mono text-[7.5px]">
        L1 RULES · L2 MAHALANOBIS · L3 EXPLAINABLE BI
      </text>
    </svg>
  );
}

function HyoukaCinemaPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="Hyouka visual novel narrative frame and acoustic wave plate"
    >
      {/* Widescreen 2.39:1 cinema frame */}
      <rect
        x="34"
        y="34"
        width="292"
        height="122"
        fill="#FAF8F2"
        stroke="#1A1917"
        strokeWidth="1.1"
      />
      {/* Sunlit window mullion diagonal light shafts */}
      <polygon
        points="68,34 156,34 114,156 34,156"
        className="fill-[#1A1917]/[0.04] transition-colors duration-300 group-hover:fill-[#D95D24]/[0.11]"
      />
      <polygon
        points="178,34 228,34 186,156 136,156"
        fill="#1A1917"
        fillOpacity="0.03"
      />
      {/* Window pane lines */}
      <line x1="34" y1="88" x2="326" y2="88" stroke="#1A1917" strokeOpacity="0.2" strokeWidth="0.8" />
      <line x1="168" y1="34" x2="168" y2="156" stroke="#1A1917" strokeOpacity="0.2" strokeWidth="0.8" />

      {/* Subtitle cadence bar inside frame */}
      <line x1="94" y1="138" x2="266" y2="138" stroke="#1A1917" strokeWidth="1.2" />
      <line x1="128" y1="146" x2="232" y2="146" stroke="#5A564E" strokeWidth="0.8" />

      {/* Acoustic foley waveform underneath */}
      <g
        fill="none"
        strokeWidth="1"
        className="stroke-[#5A564E] transition-colors duration-300 group-hover:stroke-[#D95D24]"
      >
        <path d="M34,184 Q56,170 78,184 T122,184 T166,184 T210,184 T254,184 T298,184 L326,184" />
      </g>
    </svg>
  );
}

function LunaraFlaconPlate() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full"
      role="img"
      aria-label="Lunara de Parfum golden-ratio flacon elevation plate"
    >
      {/* Golden-ratio concentric refraction arcs */}
      <circle
        cx="180"
        cy="116"
        r="76"
        fill="none"
        stroke="#1A1917"
        strokeOpacity="0.14"
        strokeWidth="0.8"
      />
      <circle
        cx="180"
        cy="116"
        r="52"
        fill="none"
        className="stroke-[#1A1917]/25 transition-colors duration-300 group-hover:stroke-[#D95D24]/60"
        strokeWidth="0.85"
        strokeDasharray="3 3"
      />

      {/* Architectural flacon elevation */}
      <g stroke="#1A1917" strokeWidth="1.15">
        {/* Cap */}
        <rect x="162" y="34" width="36" height="26" fill="#1A1917" />
        {/* Collar */}
        <rect x="169" y="60" width="22" height="10" fill="#FAF8F2" />
        {/* Glass vessel */}
        <rect x="132" y="70" width="96" height="112" fill="#FAF8F2" />
        {/* Inner liquid level */}
        <rect
          x="138"
          y="92"
          width="84"
          height="82"
          className="fill-[#1A1917]/[0.05] transition-colors duration-300 group-hover:fill-[#D95D24]/[0.13]"
          strokeWidth="0.7"
        />
        {/* Typographic label plate */}
        <rect x="150" y="104" width="60" height="44" fill="#F4F0E5" strokeWidth="0.8" />
      </g>
      <line x1="162" y1="120" x2="198" y2="120" stroke="#1A1917" strokeWidth="1" />
      <line x1="168" y1="130" x2="192" y2="130" stroke="#5A564E" strokeWidth="0.75" />

      {/* Proportion ticks */}
      <line x1="116" y1="70" x2="116" y2="182" stroke="#5A564E" strokeWidth="0.7" />
      <line x1="112" y1="70" x2="120" y2="70" stroke="#5A564E" strokeWidth="0.7" />
      <line x1="112" y1="182" x2="120" y2="182" stroke="#5A564E" strokeWidth="0.7" />
      <text x="72" y="129" className="fill-[#5A564E] font-mono text-[7.5px]">
        1 : 1.618
      </text>
    </svg>
  );
}
