export type FolioId = 'index' | 'works' | 'lab' | 'stats' | 'booking';

export type ProjectCategory =
  | 'ALL'
  | 'INTERACTIVE WEB'
  | 'UI/UX & 3D'
  | 'DATA & AI';

export interface FolioTabMeta {
  id: FolioId;
  number: string;
  label: string;
  title: string;
  shortcut: string;
}

export interface DossierLens {
  id: 'design' | 'engineering' | 'impact';
  roman: string;
  label: string;
  headline: string;
  narrative: string;
  specifications: Array<{ label: string; value: string }>;
}

export interface CaseStudyDossier {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  projectType: string;
  year: string;
  client: string;
  role: string;
  metaLine: string;
  summary: string;
  featured: boolean;
  metrics: Array<{ value: string; label: string; context: string }>;
  stack: string[];
  liveUrl: string;
  sourceUrl: string;
  lenses: DossierLens[];
}

export interface CapabilityPillar {
  number: string;
  title: string;
  subtitle: string;
  proficiency: number; // 0-100
  tools: string[];
  note: string;
}

export interface CareerEntry {
  period: string;
  role: string;
  organization: string;
  location: string;
  highlights: string;
}

export const MEDIA_ASSETS = {
  startFrame: '/assets/aistudio/Black_book_on_stone_desk_6808f7eb_7e98ac96.jpg',
  introIdle: '/assets/aistudio/Book_on_travertine_table_0efc3ab5_1080p_05ecd396.mp4',
  introOpen: '/assets/aistudio/Book_opening_on_desk_4abb9b99_1080p_9bb5676e.mp4',
  paperBg: '/assets/aistudio/Blank_paper_in_morning_light_dcf18a58_16b1e43b.jpg',
} as const;

export const FOLIO_TABS: FolioTabMeta[] = [
  { id: 'index', number: '01', label: 'INDEX', title: 'FOLIO 01 · INDEX', shortcut: '1' },
  { id: 'works', number: '02', label: 'WORKS', title: 'FOLIO 02 · WORKS', shortcut: '2' },
  { id: 'lab', number: '03', label: 'LAB', title: 'FOLIO 03 · LAB', shortcut: '3' },
  { id: 'stats', number: '04', label: 'STATS', title: 'FOLIO 04 · STATS', shortcut: '4' },
  { id: 'booking', number: '05', label: 'BOOKING', title: 'FOLIO 05 · BOOKING', shortcut: '5' },
];

export const PROJECT_FILTERS: ProjectCategory[] = [
  'ALL',
  'INTERACTIVE WEB',
  'UI/UX & 3D',
  'DATA & AI',
];

export const CASE_STUDY_DOSSIERS: CaseStudyDossier[] = [
  {
    id: 'monolith-ai',
    number: '01',
    slug: 'monolith-ai',
    title: 'MONOLITH.AI',
    subtitle: 'B2B AI Configurator & Executive System',
    category: 'DATA & AI',
    projectType: 'TECHNICAL PROJECT',
    year: '2026',
    client: 'Monolith Systems · Singapore & Zurich',
    role: 'Lead UI/UX Architect & Creative Frontend Engineer',
    metaLine: 'EST. 2026 · B2B AI CONFIGURATOR · REACT & DATA ARCH',
    summary:
      'An executive-grade enterprise AI architecture configurator translating complex token budgets, latency SLAs, and inference topologies into a calm Swiss specification canvas.',
    featured: true,
    metrics: [
      { value: '+41%', label: 'Proposal Velocity', context: 'Across 64 enterprise evaluations in Q1–Q2 2026' },
      { value: '18 ms', label: 'Canvas Recompute', context: 'Deterministic cost-latency constraint solver' },
      { value: '99.4%', label: 'Spec Accuracy', context: 'Validated against production billing ledgers' },
    ],
    stack: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS', 'Data Architecture', 'Design Systems'],
    liveUrl: 'https://monolith-spec.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/monolith-ai',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Replacing noisy SaaS dashboards with Swiss specification clarity.',
        narrative:
          'Enterprise buyers struggled to compare multi-model deployments inside dense tables. We restructured the entire workflow into a single-elevation architectural canvas with clear tabular figures, progressive disclosure, and restrained terracotta focus indicators.',
        specifications: [
          { label: 'Grid System', value: '12-column Swiss modular grid, 8px baseline' },
          { label: 'Typographic Scale', value: 'Plus Jakarta Sans + JetBrains Mono tabular-nums' },
          { label: 'Usability Testing', value: '14 CTO interviews across APAC & DACH' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'Zero-jank reactive topology solver with deterministic state.',
        narrative:
          'Built a pure TypeScript constraint graph that updates cost envelopes and throughput curves synchronously as parameters shift, paired with compositor-only Framer Motion transitions settling under 180ms.',
        specifications: [
          { label: 'State Architecture', value: 'Normalized immutable graph reducer' },
          { label: 'Frame Budget', value: '60 fps locked during live slider scrubbing' },
          { label: 'Export Pipeline', value: 'One-click architectural PDF & JSON spec' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'Statistical sensitivity modeling built directly into the UI.',
        narrative:
          'Applied Monte Carlo latency bounds (P50/P95/P99) and confidence intervals so technical directors evaluate realistic worst-case inference costs rather than naive averages.',
        specifications: [
          { label: 'Confidence Band', value: '95% bootstrapped SLA envelope' },
          { label: 'Sales Cycle Delta', value: 'Reduced technical sign-off from 19 to 11 days' },
          { label: 'Error Reduction', value: '-68% misconfigured deployment estimates' },
        ],
      },
    ],
  },
  {
    id: 'waroeng-kopi-sedap',
    number: '02',
    slug: 'waroeng-kopi-sedap',
    title: 'WAROENG KOPI SEDAP',
    subtitle: 'Interactive WebGL 2D Navier-Stokes Fluid Smoke & GSAP',
    category: 'INTERACTIVE WEB',
    projectType: 'INTERACTIVE EXPERIENCE',
    year: '2026',
    client: 'Waroeng Kopi Sedap Roastery · Nusantara',
    role: 'Creative Frontend Technologist & Shader Engineer',
    metaLine: 'EST. 2026 · WEBGL FLUID SIMULATION · GLSL & GSAP',
    summary:
      'A sensory editorial web monograph for an artisanal Indonesian coffee house, featuring real-time 2D Navier-Stokes thermal aroma curl physics responding organically to pointer velocity.',
    featured: true,
    metrics: [
      { value: '3m 42s', label: 'Average Dwell Time', context: 'Measured over 18,400 organic sessions' },
      { value: '60 fps', label: 'Fluid Solver Rate', context: 'Adaptive half-float FBO ping-pong buffers' },
      { value: '+58%', label: 'Tasting Reservations', context: 'First 90 days post-launch' },
    ],
    stack: ['WebGL', 'GLSL Shaders', 'GSAP', 'TypeScript', 'Editorial Typography'],
    liveUrl: 'https://kopisedap.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/waroeng-kopi-fluid',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Warm archival print editorial meets tactile sensory choreography.',
        narrative:
          'Rather than heavy dark templates, we grounded the roastery brand in sunlit parchment paper, roasted espresso ink, and botanical roast notes structured like an heirloom tasting journal.',
        specifications: [
          { label: 'Palette', value: 'Parchment #F4F0E5, Roast Ink #1A1917, Terracotta #D95D24' },
          { label: 'Pacing', value: '5 editorial chapters with scroll-linked pacing' },
          { label: 'Accessibility', value: 'Automatic static print fallback for reduced motion' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'Custom 2D Navier-Stokes advection & vorticity confinement.',
        narrative:
          'Implemented velocity divergence projection, Jacobi pressure iteration, and thermal buoyancy entirely in WebGL fragment shaders, orchestrated cleanly with GSAP ScrollTrigger.',
        specifications: [
          { label: 'Simulation Grid', value: '256 × 256 adaptive velocity field' },
          { label: 'Pressure Passes', value: '16 Jacobi iterations with soft dissipation' },
          { label: 'Bundle Footprint', value: '34 KB gzipped core shader engine' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'Cohort telemetry proving emotional craft drives conversion.',
        narrative:
          'Conducted A/B funnel instrumentation comparing static menu pages against the interactive tasting monograph, confirming statistically significant uplift (p < 0.01) in booking completions.',
        specifications: [
          { label: 'Significance Test', value: 'Two-proportion z-test, p = 0.0042' },
          { label: 'Bounce Reduction', value: '-37% mobile bounce rate across 4G connections' },
          { label: 'Core Web Vitals', value: 'LCP 1.3s · CLS 0.00' },
        ],
      },
    ],
  },
  {
    id: 'advan-workplus-air',
    number: '03',
    slug: 'advan-workplus-air',
    title: 'ADVAN WORKPLUS AIR',
    subtitle: '3D Hardware Exploded View & Scroll Choreography',
    category: 'UI/UX & 3D',
    projectType: '3D PRODUCT LAUNCH',
    year: '2025',
    client: 'Advan Computing · Concept Flagship',
    role: '3D Web Engineer & Interaction Designer',
    metaLine: 'EST. 2025 · 3D EXPLODED HARDWARE · THREE.JS & REACT',
    summary:
      'An orthographic and perspective 3D hardware teardown showcase dissecting an ultrathin magnesium-alloy notebook layer by layer as the visitor scrolls through thermal and acoustic chapters.',
    featured: false,
    metrics: [
      { value: '1.08 kg', label: 'Chassis Spec Highlight', context: 'Interactive layer-by-layer weight ledger' },
      { value: '7 Layers', label: 'Exploded Assemblies', context: 'Draco-compressed PBR meshes under 4.2 MB' },
      { value: '+74%', label: 'Spec Sheet Reads', context: 'Users inspecting thermal & I/O chapters' },
    ],
    stack: ['Three.js', 'React', 'TypeScript', 'GSAP', 'PBR Materials', 'Draco Mesh'],
    liveUrl: 'https://workplus-air.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/advan-workplus-3d',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Dieter Rams industrial restraint applied to consumer hardware.',
        narrative:
          'Eliminated loud gaming tropes in favor of precision callout leader lines, architectural elevation markings, and calm aluminum tonal gradations.',
        specifications: [
          { label: 'Camera Grammar', value: 'Isometric 35.26° hero locking into planar elevations' },
          { label: 'Callout Hierarchy', value: 'Single active component highlight per scroll chapter' },
          { label: 'Lighting Rig', value: 'Soft studio key + warm rim reflection map' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'Keyframe-interpolated exploded chassis with lazy asset streaming.',
        narrative:
          'Built a deterministic timeline controller mapping normalized scroll depth [0..1] to quaternion rotations and Z-axis separation vectors without frame drops.',
        specifications: [
          { label: 'Geometry Budget', value: '62k triangles total after mesh quantization' },
          { label: 'Shader Strategy', value: 'Anisotropic brushed-metal roughness maps' },
          { label: 'Fallback Mode', value: 'High-res orthographic SVG diagram on low-end GPUs' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'Scroll-depth distribution modeling for content pacing.',
        narrative:
          'Analyzed survival curves of scroll depth across pilot cohorts to tune chapter lengths so 78% of visitors reached the final specification comparison table.',
        specifications: [
          { label: 'Completion Rate', value: '78% full-page scroll completion' },
          { label: 'Interaction Rate', value: '63% toggled manual orbital inspection' },
          { label: 'Asset Load Time', value: '1.8s median interactive readiness' },
        ],
      },
    ],
  },
  {
    id: 'ccve-verification-engine',
    number: '04',
    slug: 'ccve-verification-engine',
    title: 'CCVE VERIFICATION ENGINE',
    subtitle: 'Three-Layer Statistical Verification & Data BI (B.Stat)',
    category: 'DATA & AI',
    projectType: 'STATISTICAL ARCHITECTURE',
    year: '2026',
    client: 'BPJS Healthkathon 2026 · Finalist Architecture',
    role: 'Statistician (B.Stat) & Lead Systems Architect',
    metaLine: 'EST. 2026 · THREE-LAYER VERIFICATION · PYTHON & BI',
    summary:
      'A rigorous three-layer claims verification and anomaly scoring engine combining deterministic rule audits, multivariate statistical outlier detection, and interpretable executive BI.',
    featured: false,
    metrics: [
      { value: '96.8%', label: 'Precision at Top-K', context: 'Validated on stratified synthetic audit cohorts' },
      { value: '3 Layers', label: 'Audit Pipeline', context: 'Rule gate · Z-score/Mahalanobis · Explainable AI' },
      { value: '0.42 s', label: 'Batch Scoring', context: 'Per 1,000 claim records in verification queue' },
    ],
    stack: ['Python', 'Applied Statistics', 'React', 'TypeScript', 'Data Visualization', 'AI Agents'],
    liveUrl: 'https://ccve.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/ccve-verification',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Edward Tufte data density for clinical and financial auditors.',
        narrative:
          'Auditors need verifiable evidence trails, not opaque red warning banners. Every flagged claim renders its baseline distribution, observed deviation, and explicit audit rationale side by side.',
        specifications: [
          { label: 'Information Design', value: 'Small multiples & sparkline anomaly strips' },
          { label: 'Color Semantics', value: 'Color + icon + explicit text status pairing' },
          { label: 'Review Workflow', value: 'Keyboard-first triage queue for high-volume desks' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'Modular verification pipeline with audit-ready provenance logs.',
        narrative:
          'Decoupled statistical scoring kernels from the TypeScript executive workspace so auditors can inspect parameter thresholds and reproduce every risk calculation.',
        specifications: [
          { label: 'Layer 1', value: 'Deterministic schema & policy invariant checks' },
          { label: 'Layer 2', value: 'Robust MAD & Mahalanobis multivariate distance' },
          { label: 'Layer 3', value: 'Structured LLM narrative synthesis with citations' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'False-positive suppression grounded in formal hypothesis testing.',
        narrative:
          'Applied Benjamini-Hochberg false discovery rate (FDR) control across regional facility cohorts, slashing manual audit fatigue while preserving high recall on true anomalies.',
        specifications: [
          { label: 'FDR Control', value: 'Controlled at q = 0.05 across regional clusters' },
          { label: 'Recall Lift', value: '+29% anomaly detection vs static threshold rules' },
          { label: 'Recognition', value: 'Finalist · BPJS Healthkathon 2026' },
        ],
      },
    ],
  },
  {
    id: 'hyouka-visual-novel',
    number: '05',
    slug: 'hyouka-visual-novel',
    title: 'HYOUKA VISUAL NOVEL',
    subtitle: 'Interactive Anime Narrative Portfolio & Sound Design',
    category: 'INTERACTIVE WEB',
    projectType: 'NARRATIVE EXPERIMENT',
    year: '2025',
    client: 'Personal Monograph Study · Interactive Fiction',
    role: 'Creative Developer, Dialogue Scripter & Sound Designer',
    metaLine: 'EST. 2025 · INTERACTIVE NARRATIVE · REACT & WEB AUDIO',
    summary:
      'A contemplative branching visual-novel experience exploring golden-hour classroom lighting, layered parallax cinematography, and synthesized foley acoustics in the browser.',
    featured: false,
    metrics: [
      { value: '14 Scenes', label: 'Branching Chapters', context: 'Deterministic dialogue state graph' },
      { value: '100%', label: 'Procedural Foley', context: 'Native Web Audio page, chime & rain layers' },
      { value: '4.9 / 5', label: 'Reader Rating', context: 'Community showcase feedback (310 readers)' },
    ],
    stack: ['React', 'Framer Motion', 'Web Audio API', 'TypeScript', 'Narrative UX'],
    liveUrl: 'https://hyouka-study.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/hyouka-narrative',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Cinematic letterbox framing with unhurried literary typography.',
        narrative:
          'Designed an unobtrusive subtitle and choice overlay inspired by Japanese literary paperbacks, allowing sunlit atmospheric compositions to breathe without clutter.',
        specifications: [
          { label: 'Typography', value: 'Cormorant Garamond serif dialogue + mono chapter indices' },
          { label: 'Reading Cadence', value: 'Adjustable typewriter tempo & instant skip mode' },
          { label: 'Scene Rhythm', value: 'Warm late-afternoon amber to dusk twilight progression' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'JSON-driven dialogue state machine with zero-gap audio crossfades.',
        narrative:
          'Engineered an extensible narrative engine supporting branching flags, history backlog inspection, and Web Audio gain envelopes that prevent clicks between scene cuts.',
        specifications: [
          { label: 'State Persistence', value: 'Instant chapter bookmarking via local storage' },
          { label: 'Audio Engine', value: 'Multi-bus Web Audio mixer with smooth ramps' },
          { label: 'Keyboard Control', value: 'Full Space / Enter / Arrow navigation' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'Branch traversal analytics illuminating reader curiosity.',
        narrative:
          'Mapped Markov transition probabilities across dialogue choices to refine pacing bottlenecks and raise end-to-end narrative completion.',
        specifications: [
          { label: 'Completion Rate', value: '82% reached at least one primary ending' },
          { label: 'Replay Rate', value: '39% explored alternate investigative branches' },
          { label: 'Zero Audio Glitches', value: 'Tested across Chromium, Safari & Firefox' },
        ],
      },
    ],
  },
  {
    id: 'lunara-de-parfum',
    number: '06',
    slug: 'lunara-de-parfum',
    title: 'LUNARA DE PARFUM',
    subtitle: 'Luxury 3D WebGL Storytelling & Brand Atelier',
    category: 'UI/UX & 3D',
    projectType: 'LUXURY BRAND ATELIER',
    year: '2025',
    client: 'Maison Lunara · Concept Fragrance Atelier',
    role: 'Art Director, UI/UX Designer & 3D Frontend Developer',
    metaLine: 'EST. 2025 · 3D FRAGRANCE ATELIER · WEBGL & EDITORIAL',
    summary:
      'A tactile digital flagship for a botanical extrait de parfum house, pairing refractive glass flacon inspection with an interactive olfactory pyramid and bespoke gift monograph.',
    featured: false,
    metrics: [
      { value: '3 Notes', label: 'Olfactory Architecture', context: 'Interactive top, heart & base accord matrix' },
      { value: '+46%', label: 'Discovery Set Add', context: 'Prototype usability benchmark vs static PDP' },
      { value: '0.00', label: 'Layout Shift', context: 'Strict aspect-ratio reservation across viewports' },
    ],
    stack: ['Three.js', 'Next.js', 'Tailwind CSS', 'Framer Motion', 'Brand Direction'],
    liveUrl: 'https://lunara.yusuf.studio',
    sourceUrl: 'https://github.com/yusuf-studio/lunara-parfum',
    lenses: [
      {
        id: 'design',
        roman: 'I',
        label: 'DESIGN SYSTEM (UI/UX)',
        headline: 'Kinfolk editorial calm translated to haute parfumerie.',
        narrative:
          'Stripped away aggressive e-commerce countdowns and popups, letting generous travertine whitespace, crisp Roman numerals, and tactile scent notes guide purchase confidence.',
        specifications: [
          { label: 'Proportion', value: 'Golden-ratio editorial spreads (1 : 1.618)' },
          { label: 'Micro-Copy', value: 'Botanical provenance & concentration ledgers' },
          { label: 'Checkout Flow', value: '3-step serene atelier bag with monogram engraving' },
        ],
      },
      {
        id: 'engineering',
        roman: 'II',
        label: 'ENGINEERING (CODE & MOTION)',
        headline: 'Physical glass transmission shader with subtle ambient orbit.',
        narrative:
          'Balanced realistic IOR glass refraction and soft caustic highlights with aggressive LOD texture compression so mobile devices sustain smooth frame pacing.',
        specifications: [
          { label: 'Material System', value: 'MeshPhysicalMaterial with custom env-map baking' },
          { label: 'Motion Curve', value: 'Weighted silk easing cubic-bezier(0.16, 1, 0.3, 1)' },
          { label: 'Responsive Split', value: 'Desktop atelier stage + thumb-friendly mobile tray' },
        ],
      },
      {
        id: 'impact',
        roman: 'III',
        label: 'QUANTITATIVE IMPACT (B.STAT)',
        headline: 'Conjoint preference study informing discovery-set pricing.',
        narrative:
          'Modeled scent-profile quiz responses using principal component clustering to recommend personalized 3-vial discovery kits with high perceived fit.',
        specifications: [
          { label: 'Quiz Completion', value: '89% of visitors finished the 4-question accord profile' },
          { label: 'Fit Satisfaction', value: '91% rated recommended notes as accurate' },
          { label: 'Avg. Time on Stage', value: '2m 54s inspecting bottle & notes' },
        ],
      },
    ],
  },
];

export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    number: '01',
    title: 'UI/UX & Design Architecture',
    subtitle: 'Editorial Systems · Design Tokens · Executive B2B Interfaces',
    proficiency: 95,
    tools: ['Figma', 'Swiss Grid Systems', 'Design Tokens', 'Prototyping', 'Information Architecture'],
    note: 'Translating dense technical or commercial domains into calm, museum-grade digital publications.',
  },
  {
    number: '02',
    title: 'Creative Frontend & WebGL',
    subtitle: 'Interactive Monographs · Shaders · Choreographed Motion',
    proficiency: 93,
    tools: ['React', 'Next.js', 'TypeScript', 'Three.js', 'GSAP', 'Framer Motion', 'Tailwind CSS'],
    note: 'Engineering 60fps tactile interfaces with strict accessibility, clean state architecture, and zero jank.',
  },
  {
    number: '03',
    title: 'Applied Statistics & AI Systems (B.Stat)',
    subtitle: 'Hypothesis Testing · Predictive Modeling · AI Orchestration',
    proficiency: 91,
    tools: ['Python', 'R', 'Statistical Inference', 'Data Visualization', 'AI Agents', 'RPA & BI'],
    note: 'Grounding digital products in verifiable quantitative rigor, anomaly detection, and decision telemetry.',
  },
];

export const CAREER_LEDGER: CareerEntry[] = [
  {
    period: '2026',
    role: 'AI Orchestrator & Finalist',
    organization: 'BPJS Healthkathon 2026',
    location: 'National · Indonesia',
    highlights:
      'Architected the three-layer CCVE statistical claims verification & explainable BI engine.',
  },
  {
    period: '2024–2026',
    role: 'Creative Frontend & WebGL Technologist',
    organization: 'Independent Studio · International & B2B Commissions',
    location: 'Palu, ID · Global Remote',
    highlights:
      'Delivering bespoke WebGL showcases, Swiss B2B configurators, and architectural design systems for startups & agencies.',
  },
  {
    period: '2023–2025',
    role: 'RPA Automation & POS Systems Engineer',
    organization: 'Enterprise & F&B Operations',
    location: 'Indonesia',
    highlights:
      'Automated multi-outlet reconciliation pipelines, inventory forecasting, and resilient point-of-sale workflows.',
  },
  {
    period: '2020–2024',
    role: 'B.Stat (Sarjana Terapan Statistika)',
    organization: 'Universitas Tadulako',
    location: 'Palu, Central Sulawesi',
    highlights:
      'Formal training in statistical inference, multivariate analysis, econometrics, and computational data modeling.',
  },
];

export const COMMISSION_SCOPES = [
  'UI/UX DESIGN',
  'CREATIVE WEB / WEBGL',
  'DATA & AI SYSTEM',
  'B2B RETAINER',
] as const;

export type CommissionScope = (typeof COMMISSION_SCOPES)[number];
