export type Locale = 'en' | 'id';

export type ChapterId = 'index' | 'plates' | 'practice' | 'commission';

export interface ChapterMeta {
  id: ChapterId;
  code: string;
  sectionId: string;
  label: Record<Locale, string>;
}

export interface TocItem {
  number: string;
  targetId: string;
  title: Record<Locale, string>;
  meta: Record<Locale, string>;
  previewTag: Record<Locale, string>;
  previewHeadline: Record<Locale, string>;
  previewDetail: Record<Locale, string>;
}

export interface ExhibitionPlate {
  id: string;
  plateNumber: string;
  title: string;
  subtitle: Record<Locale, string>;
  year: string;
  client: string;
  role: Record<Locale, string>;
  metrics: [string, string, string];
  summary: Record<Locale, string>;
  stack: string[];
  liveUrl: string;
  spread: {
    problem: Record<Locale, string>;
    architecture: Record<Locale, string>;
    outcome: Record<Locale, string>;
    kpis: Array<{ value: string; label: Record<Locale, string> }>;
  };
}

export interface CapabilityColumn {
  number: string;
  title: string;
  subtitle: Record<Locale, string>;
  description: Record<Locale, string>;
  deliverables: Record<Locale, string[]>;
}

export const MEDIA_ASSETS = {
  startFrame: '/assets/aistudio/Black_book_on_stone_desk_6808f7eb_7e98ac96.jpg',
  introIdle: '/assets/aistudio/Botanical_shadows_swaying_on_book_2106054c_1080p_f6b06240.mp4',
  introOpen: '/assets/aistudio/Book_opening_on_desk_4abb9b99_1080p_9bb5676e.mp4',
  paperBg: '/assets/aistudio/Blank_paper_in_morning_light_dcf18a58_16b1e43b.jpg',
} as const;

export const STUDIO_PROFILE = {
  name: 'Yusuf',
  monographTitle: 'YUSUF — MONOGRAPH VOL. 01',
  roleLine: 'UI/UX Designer · Creative Frontend Developer · Data Analyst (B.Stat)',
  location: 'Palu, Central Sulawesi, Indonesia',
  timezone: 'WITA (UTC+8)',
  availability: 'Q2–Q4 2026',
  email: 'yusufdarwis440@gmail.com',
  links: [
    { label: 'GitHub', href: 'https://github.com/yusufdarwis' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/yusufdarwis' },
    { label: 'Instagram', href: 'https://instagram.com/yusufdarwis' },
  ],
} as const;

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'index',
    code: 'CH. 01',
    sectionId: 'act-index',
    label: { en: 'INDEX', id: 'INDEKS' },
  },
  {
    id: 'plates',
    code: 'CH. 02',
    sectionId: 'act-plates',
    label: { en: 'SELECTED PLATES', id: 'KARYA TERPILIH' },
  },
  {
    id: 'practice',
    code: 'CH. 03',
    sectionId: 'act-practice',
    label: { en: 'PRACTICE', id: 'PRAKTIK' },
  },
  {
    id: 'commission',
    code: 'CH. 04',
    sectionId: 'act-commission',
    label: { en: 'COMMISSION', id: 'KOMISI' },
  },
];

export const TOC_ITEMS: TocItem[] = [
  {
    number: '01',
    targetId: 'act-plates',
    title: {
      en: 'Selected Exhibition Plates',
      id: 'Selected Exhibition Plates',
    },
    meta: {
      en: '04 Case Studies',
      id: '04 Studi Kasus',
    },
    previewTag: {
      en: 'PLATES 01–04 · ARCHIVAL CATALOG',
      id: 'PLATE 01–04 · KATALOG ARSIP',
    },
    previewHeadline: {
      en: 'Monolith // 65, Monolith // BI, Kalawa Metallurgy & Brand Web',
      id: 'Monolith // 65, Monolith // BI, Kalawa Metallurgy & Brand Web',
    },
    previewDetail: {
      en: 'Interactive configurators, executive BI suites, industrial B2B architecture, and motion storytelling.',
      id: 'Konfigurator interaktif, dashboard BI eksekutif, arsitektur B2B industrial, dan narasi gerak web.',
    },
  },
  {
    number: '02',
    targetId: 'act-practice',
    title: {
      en: 'Capabilities & Technical Stack',
      id: 'Kapabilitas & Stack Teknis',
    },
    meta: {
      en: 'UI/UX · Frontend · BI',
      id: 'UI/UX · Frontend · BI',
    },
    previewTag: {
      en: 'THREE DISCIPLINARY PILLARS',
      id: 'TIGA PILAR DISIPLIN',
    },
    previewHeadline: {
      en: 'Interface Design, 60fps Engineering & Applied Analytics',
      id: 'Desain Antarmuka, Rekayasa 60fps & Analitik Terapan',
    },
    previewDetail: {
      en: 'Next.js, React, TypeScript, Tailwind, GSAP, SQL, Python, and Drizzle unified under Swiss craft.',
      id: 'Next.js, React, TypeScript, Tailwind, GSAP, SQL, Python, dan Drizzle dalam presisi Swiss.',
    },
  },
  {
    number: '03',
    targetId: 'act-profile',
    title: {
      en: 'Profile & Methodology',
      id: 'Profil & Metodologi',
    },
    meta: {
      en: 'Background & Process',
      id: 'Latar Belakang & Proses',
    },
    previewTag: {
      en: 'B.STAT · PALU, ID · GLOBAL REMOTE',
      id: 'S.STAT · PALU, ID · GLOBAL REMOTE',
    },
    previewHeadline: {
      en: 'Where statistical discipline meets editorial web craft.',
      id: 'Pertemuan disiplin statistika dengan kriya web editorial.',
    },
    previewDetail: {
      en: 'From problem framing and CRO instrumentation to deterministic production systems.',
      id: 'Dari perumusan masalah dan instrumentasi CRO hingga sistem produksi yang deterministik.',
    },
  },
  {
    number: '04',
    targetId: 'act-commission',
    title: {
      en: 'Commission Slip',
      id: 'Lembar Komisi',
    },
    meta: {
      en: 'Start a Project',
      id: 'Mulai Proyek',
    },
    previewTag: {
      en: 'Q2–Q4 2026 AVAILABILITY',
      id: 'KETERSEDIAAN Q2–Q4 2026',
    },
    previewHeadline: {
      en: 'Direct studio booking for B2B products & bespoke websites.',
      id: 'Pemesanan studio langsung untuk produk B2B & situs khusus.',
    },
    previewDetail: {
      en: 'Select scope, budget bracket, and receive an immediate archived reference number.',
      id: 'Pilih cakupan, kisaran anggaran, dan terima nomor referensi arsip secara instan.',
    },
  },
];

export const EXHIBITION_PLATES: ExhibitionPlate[] = [
  {
    id: 'monolith-65',
    plateNumber: 'PLATE 01',
    title: 'MONOLITH // 65',
    subtitle: {
      en: 'D2C Custom Mechanical Keyboard & 7-Layer Configurator',
      id: 'Keyboard Mekanikal Kustom D2C & Konfigurator 7-Lapisan',
    },
    year: '2026',
    client: 'Monolith Hardware Lab · Direct-to-Consumer',
    role: {
      en: 'UI/UX Architect, Interactive SVG Engineer & Web Audio Designer',
      id: 'Arsitek UI/UX, Engineer SVG Interaktif & Desainer Web Audio',
    },
    metrics: ['60FPS SVG ENGINE', 'WEB AUDIO SYNTH', '+34% AOV LIFT'],
    summary: {
      en: 'A tactile D2C flagship pairing a 7-layer exploded mechanical keyboard configurator with real-time acoustic switch synthesis and transparent BOM pricing.',
      id: 'Flagship D2C taktil yang memadukan konfigurator keyboard mekanikal 7-lapisan dengan sintesis akustik switch real-time dan transparansi harga komponen.',
    },
    stack: ['Next.js', 'TypeScript', 'SVG Engine', 'Web Audio API', 'Tailwind CSS', 'CRO'],
    liveUrl: 'https://monolith65.yusuf.studio',
    spread: {
      problem: {
        en: 'Custom mechanical keyboard buyers face steep configuration friction—confusing plate materials, mount tolerances, and acoustic tradeoffs caused 62% cart abandonment on legacy multi-step forms.',
        id: 'Pembeli keyboard mekanikal kustom sering terhambat kompleksitas material plate, gasket mount, dan karakter akustik sehingga memicu 62% pembatalan keranjang pada formulir lama.',
      },
      architecture: {
        en: 'Engineered a pure-vector 7-layer exploded schematic running at 60fps alongside a procedural Web Audio API switch synthesizer (tactile, linear, silent) and live bill-of-materials pricing.',
        id: 'Merancang skematik 7-lapisan berbasis vektor murni 60fps disertai synthesizer akustik Web Audio API (tactile, linear, silent) serta kalkulasi harga komponen secara langsung.',
      },
      outcome: {
        en: 'Configuration completion rose sharply while premium brass-weight and acoustic-foam upgrades lifted average order value by +34% across launch cohorts.',
        id: 'Penyelesaian konfigurasi meningkat tajam sementara opsi upgrade brass weight dan poron foam menaikkan nilai pesanan rata-rata (AOV) sebesar +34%.',
      },
      kpis: [
        { value: '+34%', label: { en: 'Average Order Value Lift', id: 'Kenaikan Nilai Pesanan (AOV)' } },
        { value: '60 fps', label: { en: '7-Layer Vector Engine', id: 'Mesin Vektor 7-Lapisan' } },
        { value: '0.8s', label: { en: 'First Interactive Render', id: 'Waktu Render Interaktif' } },
      ],
    },
  },
  {
    id: 'monolith-bi',
    plateNumber: 'PLATE 02',
    title: 'MONOLITH // BI',
    subtitle: {
      en: 'Enterprise Revenue & Marketing Attribution Command Center',
      id: 'Pusat Komando Pendapatan Enterprise & Atribusi Pemasaran',
    },
    year: '2026',
    client: 'Monolith Commerce Intelligence · B2B SaaS',
    role: {
      en: 'Product Designer, Frontend Architect & BI Data Analyst',
      id: 'Desainer Produk, Arsitek Frontend & Analis Data BI',
    },
    metrics: ['CROSS-FILTERING', 'WHAT-IF FORECASTER', '6 ENDPOINTS'],
    summary: {
      en: 'A Swiss light-mode executive BI command center unifying multi-touch attribution, CM1–CM3 contribution margin waterfalls, and scenario forecasting across 6 live data endpoints.',
      id: 'Command center BI eksekutif bergaya Swiss light-mode yang menyatukan atribusi multi-kanal, waterfall margin kontribusi CM1–CM3, dan simulasi skenario pada 6 endpoint data.',
    },
    stack: ['Next.js', 'React', 'TypeScript', 'SQL', 'Drizzle', 'SVG Charts'],
    liveUrl: 'https://monolith-bi.yusuf.studio',
    spread: {
      problem: {
        en: 'Finance and growth teams operated from disconnected spreadsheets—ROAS metrics hid fulfillment erosion between CM1 gross margin and CM3 net contribution.',
        id: 'Tim keuangan dan pertumbuhan bekerja di spreadsheet terpisah—angka ROAS menutupi erosi biaya logistik antara margin kotor CM1 hingga kontribusi bersih CM3.',
      },
      architecture: {
        en: 'Architected 6 normalized SQL/Drizzle analytical endpoints powering synchronized cross-filtering, an interactive CM1–CM3 waterfall ledger, and an elasticity-calibrated what-if spend forecaster.',
        id: 'Membangun 6 endpoint analitik SQL/Drizzle terstruktur yang menggerakkan cross-filtering sinkron, grafik waterfall CM1–CM3 interaktif, dan simulator proyeksi anggaran what-if.',
      },
      outcome: {
        en: 'Cut weekly executive reporting prep from 14 hours to live self-serve inspection and identified 18% wasted paid-media spend within the first billing cycle.',
        id: 'Memangkas persiapan laporan mingguan eksekutif dari 14 jam menjadi inspeksi real-time dan mendeteksi 18% pemborosan belanja iklan pada siklus pertama.',
      },
      kpis: [
        { value: '6 APIs', label: { en: 'Normalized BI Endpoints', id: 'Endpoint BI Ternormalisasi' } },
        { value: 'CM1–CM3', label: { en: 'Full Margin Waterfall', id: 'Waterfall Margin Lengkap' } },
        { value: '-18%', label: { en: 'Wasted Ad Spend Flagged', id: 'Pemborosan Iklan Terdeteksi' } },
      ],
    },
  },
  {
    id: 'kalawa-metallurgy',
    plateNumber: 'PLATE 03',
    title: 'KALAWA METALLURGY',
    subtitle: {
      en: 'Integrated Nickel Downstreaming & EV Battery Value Chain',
      id: 'Hilirisasi Nikel Terintegrasi & Rantai Nilai Baterai EV',
    },
    year: '2025',
    client: 'Kalawa Industrial Resources · Sulawesi & Global Offtake',
    role: {
      en: 'Lead UX Strategist & Industrial Frontend Engineer',
      id: 'Lead UX Strategist & Engineer Frontend Industrial',
    },
    metrics: ['7-PAGE ARCHITECTURE', 'ESG TELEMETRY', 'B2B OFFTAKE RFQ'],
    summary: {
      en: 'An institutional 7-page industrial portal presenting HPAL/RKEF smelting telemetry, traceable ESG compliance disclosures, and structured B2B offtake RFQ workflows for global EV buyers.',
      id: 'Portal industrial institusional 7 halaman yang menyajikan skematik proses HPAL/RKEF, telemetri kepatuhan ESG, dan alur RFQ offtake B2B bagi pembeli baterai EV global.',
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Data Visualization', 'B2B UX'],
    liveUrl: 'https://kalawa.yusuf.studio',
    spread: {
      problem: {
        en: 'International EV battery procurement officers needed verifiable metallurgical specifications, carbon-intensity disclosures, and structured contract intake—not generic corporate brochures.',
        id: 'Tim pengadaan baterai EV internasional membutuhkan spesifikasi metalurgi terverifikasi, transparansi jejak karbon, dan alur kontrak terstruktur—bukan sekadar brosur korporat.',
      },
      architecture: {
        en: 'Designed a 7-page institutional information architecture featuring interactive HPAL & RKEF process schematics, quarterly ESG emissions ledgers, and a validated B2B Offtake RFQ desk.',
        id: 'Merancang arsitektur informasi institusional 7 halaman berisi skematik proses HPAL & RKEF interaktif, buku besar emisi ESG kuartalan, dan meja RFQ offtake B2B tervalidasi.',
      },
      outcome: {
        en: 'Elevated institutional credibility with European and East Asian OEM delegates, doubling qualified technical RFQ submissions in the first quarter after deployment.',
        id: 'Meningkatkan kredibilitas institusional di hadapan delegasi OEM Eropa dan Asia Timur, menggandakan pengajuan RFQ teknis berkualitas pada kuartal pertama.',
      },
      kpis: [
        { value: '7 Pages', label: { en: 'Institutional Architecture', id: 'Arsitektur Institusional' } },
        { value: '2.1×', label: { en: 'Qualified Offtake RFQs', id: 'RFQ Offtake Berkualitas' } },
        { value: '100%', label: { en: 'Auditable ESG Disclosures', id: 'Transparansi Data ESG' } },
      ],
    },
  },
  {
    id: 'waroeng-kopi-anime',
    plateNumber: 'PLATE 04',
    title: 'WAROENG KOPI SEDAP & ANIME STUDIO',
    subtitle: {
      en: 'Interactive Brand Storytelling & Motion Web',
      id: 'Penceritaan Merek Interaktif & Web Berbasis Gerak',
    },
    year: '2025',
    client: 'Nusantara Roastery & Interactive Narrative Studio',
    role: {
      en: 'Creative Developer, Motion Choreographer & Bilingual UX Designer',
      id: 'Creative Developer, Koreografer Gerak & Desainer UX Dwibahasa',
    },
    metrics: ['CUSTOM SCROLL MOTION', 'BILINGUAL UX', '99 LIGHTHOUSE'],
    summary: {
      en: 'Dual flagship creative web productions uniting custom scroll-driven motion choreography, tactile atmospheric storytelling, and seamless EN/ID typography with near-perfect web performance.',
      id: 'Dua produksi web kreatif unggulan yang memadukan koreografi gerak berbasis scroll, penceritaan atmosferik taktil, dan tipografi EN/ID mulus dengan performa web prima.',
    },
    stack: ['React', 'GSAP', 'Framer Motion', 'Tailwind CSS', 'Web Audio', 'i18n'],
    liveUrl: 'https://storycraft.yusuf.studio',
    spread: {
      problem: {
        en: 'Artisanal F&B and narrative brands often sacrifice loading speed and mobile legibility when attempting cinematic web experiences, causing high bounce rates on cellular connections.',
        id: 'Merek F&B artisanal dan studio naratif kerap mengorbankan kecepatan muat dan keterbacaan mobile saat mengejar tampilan sinematik, sehingga memicu bounce rate tinggi.',
      },
      architecture: {
        en: 'Built compositor-only scroll timelines, modular bilingual copy dictionaries, and crisp editorial layouts engineered to hold 99 Lighthouse performance scores across desktop and mobile.',
        id: 'Membangun timeline scroll khusus compositor, kamus konten dwibahasa modular, dan tata letak editorial tajam yang mempertahankan skor Lighthouse 99 di desktop maupun mobile.',
      },
      outcome: {
        en: 'Achieved 3m 42s average session dwell time and +58% reservation inquiries while cutting mobile bounce rates by 37% compared to previous static sites.',
        id: 'Mencapai rata-rata durasi kunjungan 3 menit 42 detik dan kenaikan +58% reservasi sambil menekan bounce rate mobile sebesar 37% dibanding situs sebelumnya.',
      },
      kpis: [
        { value: '99 / 100', label: { en: 'Lighthouse Performance', id: 'Performa Lighthouse' } },
        { value: '3m 42s', label: { en: 'Average Session Dwell', id: 'Rata-Rata Durasi Kunjungan' } },
        { value: '+58%', label: { en: 'Direct Inquiries Lift', id: 'Kenaikan Reservasi Langsung' } },
      ],
    },
  },
];

export const CAPABILITY_COLUMNS: CapabilityColumn[] = [
  {
    number: '01',
    title: 'UI/UX & CRO Architecture',
    subtitle: {
      en: 'Editorial Systems · Conversion Engineering · Design Tokens',
      id: 'Sistem Editorial · Rekayasa Konversi · Design Token',
    },
    description: {
      en: 'Structuring complex SaaS, D2C configurators, and B2B industrial portals into calm, legible hierarchies calibrated to reduce friction and increase conversion.',
      id: 'Menata SaaS kompleks, konfigurator D2C, dan portal B2B industrial menjadi hierarki yang tenang, tajam, dan terukur untuk menekan friksi serta menaikkan konversi.',
    },
    deliverables: {
      en: [
        'Information architecture & user-flow mapping',
        'Swiss modular design systems & Figma tokens',
        'Funnel diagnostics & CRO experimentation',
      ],
      id: [
        'Arsitektur informasi & pemetaan alur pengguna',
        'Sistem desain modular Swiss & token Figma',
        'Diagnostik funnel & eksperimen CRO',
      ],
    },
  },
  {
    number: '02',
    title: 'Creative Frontend Engineering',
    subtitle: {
      en: '60fps Interfaces · Motion Systems · Interactive SVG/Canvas',
      id: 'Antarmuka 60fps · Sistem Gerak · SVG/Canvas Interaktif',
    },
    description: {
      en: 'Building deterministic, type-safe web applications where typography, spring physics, and bespoke interactive schematics respond instantaneously across devices.',
      id: 'Membangun aplikasi web deterministik dan type-safe di mana tipografi, fisika pegas, serta skematik interaktif merespons seketika di seluruh perangkat.',
    },
    deliverables: {
      en: [
        'Production Next.js, React & TypeScript architecture',
        'GSAP & Framer Motion choreography (compositor-only)',
        'Interactive configurators, Web Audio & 99+ Lighthouse',
      ],
      id: [
        'Arsitektur produksi Next.js, React & TypeScript',
        'Koreografi GSAP & Framer Motion khusus compositor',
        'Konfigurator interaktif, Web Audio & Lighthouse 99+',
      ],
    },
  },
  {
    number: '03',
    title: 'Business Intelligence & Data Analytics',
    subtitle: {
      en: 'Applied Statistics (B.Stat) · Margin Modeling · Executive BI',
      id: 'Statistika Terapan (S.Stat) · Pemodelan Margin · BI Eksekutif',
    },
    description: {
      en: 'Turning raw operational and marketing tables into auditable attribution engines, contribution-margin waterfalls, and statistical forecasting workspaces.',
      id: 'Mengolah tabel operasional dan pemasaran mentah menjadi mesin atribusi teraudit, waterfall margin kontribusi, serta ruang simulasi peramalan statistik.',
    },
    deliverables: {
      en: [
        'CM1–CM3 contribution margin & attribution modeling',
        'Hypothesis testing, cohort analysis & anomaly detection',
        'SQL, Python & Drizzle analytical pipelines',
      ],
      id: [
        'Pemodelan margin kontribusi CM1–CM3 & atribusi',
        'Uji hipotesis, analisis kohort & deteksi anomali',
        'Pipeline analitik SQL, Python & Drizzle',
      ],
    },
  },
];

export const CORE_TECH_STACK = [
  'Next.js',
  'React',
  'TypeScript',
  'Tailwind',
  'GSAP',
  'SQL',
  'Python',
  'Drizzle',
] as const;

export const PROFILE_MILESTONES = [
  {
    period: '2026',
    title: {
      en: 'Independent Product Architect & Finalist, BPJS Healthkathon',
      id: 'Arsitek Produk Independen & Finalis BPJS Healthkathon',
    },
    detail: {
      en: 'Leading global B2B commissions spanning executive BI systems, interactive D2C configurators, and statistical verification engines.',
      id: 'Memimpin komisi B2B global mencakup sistem BI eksekutif, konfigurator D2C interaktif, dan mesin verifikasi statistik.',
    },
  },
  {
    period: '2023–2025',
    title: {
      en: 'Creative Frontend Technologist & Automation Systems Engineer',
      id: 'Creative Frontend Technologist & Engineer Sistem Otomasi',
    },
    detail: {
      en: 'Engineered industrial portals, motion-led brand flagships, RPA pipelines, and point-of-sale data reconciliation tools.',
      id: 'Merancang portal industrial, flagship merek berbasis gerak, pipeline RPA, dan sistem rekonsiliasi data POS.',
    },
  },
  {
    period: '2020–2024',
    title: {
      en: 'B.Stat (Sarjana Terapan Statistika) — Universitas Tadulako',
      id: 'S.Stat (Sarjana Terapan Statistika) — Universitas Tadulako',
    },
    detail: {
      en: 'Rigorous foundation in statistical inference, econometrics, experimental design, and quantitative decision systems.',
      id: 'Fondasi kuat dalam inferensi statistika, ekonometrika, desain eksperimen, dan sistem keputusan kuantitatif.',
    },
  },
] as const;

export const COMMISSION_SERVICES = [
  { id: 'uiux-cro', en: 'UI/UX & CRO Architecture', idLabel: 'Arsitektur UI/UX & CRO' },
  { id: 'creative-web', en: 'Creative Frontend & Motion', idLabel: 'Creative Frontend & Gerak' },
  { id: 'bi-analytics', en: 'BI Dashboard & Data Analytics', idLabel: 'Dashboard BI & Analitik Data' },
  { id: 'full-product', en: 'End-to-End Digital Product', idLabel: 'Produk Digital End-to-End' },
] as const;

export const BUDGET_BRACKETS = [
  '$3K – $7K',
  '$7K – $15K',
  '$15K – $30K',
  'RETAINER / CUSTOM',
] as const;

export type CommissionServiceId = (typeof COMMISSION_SERVICES)[number]['id'];
export type BudgetBracket = (typeof BUDGET_BRACKETS)[number];
