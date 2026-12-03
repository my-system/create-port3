export type Locale = 'en' | 'id';

export type ChapterId = 'index' | 'plates' | 'practice' | 'commission';

export type ProjectCategory =
  | 'Cinematic & Interactive Web'
  | 'E-Commerce & Product'
  | 'Web App & System'
  | 'Company Profile & Editorial'
  | 'Automation, Video & AI Tools'
  | 'Portfolio & Showcase';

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

export interface ProjectMediaSet {
  /** Lightweight short MP4 clip prioritized for fast loading & smooth preview */
  previewVideo?: string;
  /** Primary cover image / video poster */
  coverImage?: string;
  /** Optional secondary 1080p showcase image */
  showcaseImage?: string;
}

export interface ExhibitionPlate {
  id: string;
  repoName: string;
  plateNumber: string;
  title: string;
  subtitle: Record<Locale, string>;
  category: ProjectCategory;
  year: string;
  role: Record<Locale, string>;
  metrics: [string, string, string];
  summary: Record<Locale, string>;
  whyShowcase: Record<Locale, string>;
  features: Record<Locale, string[]>;
  stack: string[];
  liveUrl: string | null;
  githubUrl: string;
  media: ProjectMediaSet;
}

export interface SpecialistProject {
  id: string;
  index: string;
  repoName: string;
  title: string;
  category: ProjectCategory;
  year: string;
  tagline: Record<Locale, string>;
  summary: Record<Locale, string>;
  features: string[];
  stack: string[];
  liveUrl: string | null;
  githubUrl: string;
  media?: ProjectMediaSet;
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
  outroClose: '/assets/portfolio/brand/book-closing-reverse-1080p.mp4',
  paperBg: '/assets/aistudio/Blank_paper_in_morning_light_dcf18a58_16b1e43b.jpg',
  avatarStudio: '/assets/portfolio/brand/avatar-yusuf-studio.png',
  avatar3d: '/assets/portfolio/brand/avatar-yusuf-3d.png',
  coverBanner: '/assets/portfolio/brand/cover-banner-1080p.png',
  showreelVideo: '/assets/portfolio/brand/showreel-30s-editorial-sound.mp4',
  aboutIntroVideo: '/assets/portfolio/brand/about-yusuf-intro-1080p.mp4',
} as const;

export const STUDIO_PROFILE = {
  name: 'Yusuf, S.Stat',
  monographTitle: 'YUSUF — MONOGRAPH VOL. 01',
  roleLine: 'Creative Web Developer · UI/UX Designer · Full-Stack & Statistician (S.Stat)',
  location: 'Palu, Central Sulawesi, Indonesia',
  timezone: 'WITA (UTC+8)',
  availability: 'Q2–Q4 2026',
  email: 'yusufdarwis440@gmail.com',
  githubProfile: 'https://github.com/my-system',
  links: [
    { label: 'GitHub', href: 'https://github.com/my-system' },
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
    label: { en: 'SELECTED WORKS', id: 'KARYA TERPILIH' },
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
      en: 'Flagship Exhibition Plates',
      id: '8 Karya Flagship Utama',
    },
    meta: {
      en: '08 Flagship Works · Live Demos & Reels',
      id: '08 Karya Utama · Live Demo & Video',
    },
    previewTag: {
      en: 'TIER 1 · PLATES 01–08',
      id: 'TIER 1 · PLATE 01–08',
    },
    previewHeadline: {
      en: 'Waroeng Kopi Sedap, ZERO HOUR, LUNARA, Advan 3D, Sentinel V3 & More',
      id: 'Waroeng Kopi Sedap, ZERO HOUR, LUNARA, Advan 3D, Sentinel V3 & Lainnya',
    },
    previewDetail: {
      en: 'WebGL fluid simulations, 3D exploded hardware showcases, audit dashboards, corporate profiles, and 60fps AI promo engines.',
      id: 'Simulasi fluida WebGL, pameran 3D exploded hardware, dashboard audit, profil korporasi, hingga engine video AI 60fps.',
    },
  },
  {
    number: '02',
    targetId: 'act-archive',
    title: {
      en: 'Specialist Works Archive',
      id: 'Arsip 10 Karya Spesialis',
    },
    meta: {
      en: '10 Business, SaaS, Statistics & AI Apps',
      id: '10 Aplikasi Bisnis, SaaS, Statistik & AI',
    },
    previewTag: {
      en: 'TIER 2 · CURATED INDEX (10 WORKS)',
      id: 'TIER 2 · INDEKS ARSIP (10 KARYA)',
    },
    previewHeadline: {
      en: 'Aspirasi Sehat, StatLab, E-Commerce, Apotheca, LayerCut AI & AETHER',
      id: 'Aspirasi Sehat, StatLab, E-Commerce, Apotheca, LayerCut AI & AETHER',
    },
    previewDetail: {
      en: 'Production client platforms, statistical analysis workspaces, vertical video automation, and 35mm cinema portals.',
      id: 'Sistem klien nyata, platform analisis uji statistik, otomasi video vertikal, serta portofolio sinema 35mm.',
    },
  },
  {
    number: '03',
    targetId: 'act-practice',
    title: {
      en: 'Practice, Showreel & Profile',
      id: 'Praktik, Showreel & Profil',
    },
    meta: {
      en: 'Yusuf, S.Stat · 30s Reel & Methodology',
      id: 'Yusuf, S.Stat · Showreel 30s & Metodologi',
    },
    previewTag: {
      en: 'S.STAT · CREATIVE WEB · AI AUTOMATION',
      id: 'S.STAT · WEB SINEMATIK · OTOMASI AI',
    },
    previewHeadline: {
      en: 'Where statistical rigor meets cinematic WebGL & full-stack engineering.',
      id: 'Pertemuan ketepatan statistika dengan rekayasa WebGL sinematik & full-stack.',
    },
    previewDetail: {
      en: 'Explore the 30s editorial showreel, studio portrait, core stack (Next.js, Three.js, GSAP, Supabase, Python, FFmpeg), and CV.',
      id: 'Saksikan showreel editorial 30 detik, potret studio, stack inti (Next.js, Three.js, GSAP, Supabase, Python, FFmpeg), dan CV.',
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
      en: 'Start a Project · Q2–Q4 2026',
      id: 'Mulai Proyek · Q2–Q4 2026',
    },
    previewTag: {
      en: 'DIRECT STUDIO BOOKING',
      id: 'PEMESANAN STUDIO LANGSUNG',
    },
    previewHeadline: {
      en: 'Bespoke cinematic websites, SaaS platforms & AI media pipelines.',
      id: 'Website sinematik khusus, aplikasi SaaS & pipeline otomasi AI.',
    },
    previewDetail: {
      en: 'Select scope, budget bracket, and receive an immediate archived reference number in Firestore.',
      id: 'Pilih cakupan, kisaran anggaran, dan terima nomor referensi arsip secara instan di Firestore.',
    },
  },
];

/**
 * TIER 1 — 8 Curated Flagship Exhibition Plates (strictly verified against Master Brief & JSON).
 * Zero duplicates, zero excluded/legacy repositories.
 */
export const EXHIBITION_PLATES: ExhibitionPlate[] = [
  {
    id: 'cofe-cinema',
    repoName: 'cofe-cinema',
    plateNumber: 'PLATE 01',
    title: 'Waroeng Kopi Sedap — Cinematic WebGL Cafe',
    subtitle: {
      en: 'Cinematic WebGL Coffee Fluid Simulation & Scroll Storytelling',
      id: 'Pengalaman Web Kafe Sinematik dengan Simulasi Fluida Asap WebGL',
    },
    category: 'Cinematic & Interactive Web',
    year: '2026',
    role: {
      en: 'Creative Web Developer & WebGL Motion Architect',
      id: 'Creative Web Developer & Arsitek Gerak WebGL',
    },
    metrics: ['WEBGL FLUID', 'GSAP + LENIS', '60FPS REEL'],
    summary: {
      en: 'A cinematic artisanal coffee house experience blending interactive WebGL coffee-steam fluid simulation, GSAP ScrollTrigger choreography, and butter-smooth Lenis inertia scrolling.',
      id: 'Pengalaman web kafe sinematik dengan simulasi fluida asap kopi WebGL, GSAP ScrollTrigger & Lenis—menghadirkan ruang cerita kedai kopi berkelas agensi.',
    },
    whyShowcase: {
      en: 'Agency-grade visual atmosphere, silky 60fps scroll choreography, live Vercel deployment, and short WebGL capture.',
      id: 'Visual kelas agensi, animasi mulus, lengkap dengan live demo Vercel & rekaman video 60 FPS.',
    },
    features: {
      en: [
        'Real-time WebGL coffee-steam fluid dynamics reacting to scroll & pointer presence.',
        'GSAP ScrollTrigger narrative pacing paired with Lenis smooth inertia scroll.',
        'Atmospheric dark-roast editorial typography calibrated for 60fps playback.',
      ],
      id: [
        'Simulasi fluida asap kopi WebGL real-time yang merespons guliran dan interaksi.',
        'Koreografi naratif GSAP ScrollTrigger berpadu dengan guliran halus Lenis.',
        'Tipografi editorial kedai kopi sinematik yang dioptimalkan untuk 60fps.',
      ],
    },
    stack: ['HTML', 'Vite', 'GSAP', 'Lenis', 'Canvas/WebGL'],
    liveUrl: 'https://cofe-cinema.vercel.app',
    githubUrl: 'https://github.com/my-system/cofe-cinema',
    media: {
      previewVideo: '/assets/portfolio/flagship/waroeng-kopi-clip-short.mp4',
      coverImage: '/assets/portfolio/flagship/waroeng-kopi-cover.jpg',
      showcaseImage: '/assets/portfolio/flagship/waroeng-kopi-showcase-1080p.png',
    },
  },
  {
    id: 'zero-hour',
    repoName: 'zero-hour',
    plateNumber: 'PLATE 02',
    title: 'ZERO HOUR — Chrono Kinematics',
    subtitle: {
      en: 'One-Continuous-Shot Horology Journey from Outer Space to Mechanical Caliber',
      id: 'Perjalanan Kinematik One-Continuous-Shot Menuju Mekanisme Jam Presisi',
    },
    category: 'Cinematic & Interactive Web',
    year: '2026',
    role: {
      en: 'Creative Technologist, Canvas Engineer & FFmpeg Pipeline Author',
      id: 'Creative Technologist, Engineer Canvas & Pipeline FFmpeg',
    },
    metrics: ['ASTROLABE SVG', 'STARDUST CANVAS', '1080P XFADE'],
    summary: {
      en: 'An unbroken cinematic descent from deep space into the mechanical heart of a luxury timepiece—combining gyroscopic SVG astrolabes, HTML5 golden stardust particles, and zero-jump hardware-decoded video seeking.',
      id: 'Sebuah perjalanan kinematik satu detik abadi dari luar angkasa menuju jantung horologi mekanik—memadukan astrolabe gyroscopic SVG, partikel debu bintang emas, dan transisi xfade tanpa jeda.',
    },
    whyShowcase: {
      en: 'Spectacular continuous-shot visual direction featuring gyroscopic SVG astrolabe mechanics, HTML5 stardust canvas, and hands-free theater mode.',
      id: 'Konsep visual spektakuler dengan astrolabe SVG, partikel stardust emas, mode Theater Autoplay, serta live demo & video 60 FPS.',
    },
    features: {
      en: [
        'Interactive gyroscopic SVG astrolabe synchronized to temporal scroll depth.',
        'Dynamic golden HTML5 Stardust Canvas particle field.',
        'Dual viewing modes: Interactive Scroll Exploration or Hands-Free Theater Autoplay.',
        'Seamless xfade transitions (zero scale jump) with non-blocking seek queue.',
      ],
      id: [
        'Animasi astrolabe gyroscopic interaktif berbasis SVG.',
        'Efek partikel debu bintang emas dinamis (HTML5 Stardust Canvas).',
        'Mode pilihan: Interactive Scroll Exploration atau Hands-Free Theater Autoplay.',
        'Transisi xfade tanpa jeda dengan decoding terakselerasi & antrean seek non-blocking.',
      ],
    },
    stack: ['HTML', 'Vite', 'Canvas/WebGL', 'FFmpeg'],
    liveUrl: 'https://zero-hour-three.vercel.app',
    githubUrl: 'https://github.com/my-system/zero-hour',
    media: {
      previewVideo: '/assets/portfolio/flagship/zero-hour-60fps-demo.mp4',
      coverImage: '/assets/portfolio/flagship/zero-hour-cover.jpg',
    },
  },
  {
    id: 'moon-water',
    repoName: 'moon-water',
    plateNumber: 'PLATE 03',
    title: 'LUNARA — Yusuf de Parfum',
    subtitle: {
      en: 'Luxury Scroll Film with Living Motion Video & Procedural Web Audio',
      id: 'Website Parfum Mewah Berbasis Narasi Gulir & Web Audio Prosedural',
    },
    category: 'E-Commerce & Product',
    year: '2026',
    role: {
      en: 'Luxury Interactive Director, Frontend & Procedural Audio Engineer',
      id: 'Sutradara Interaktif Luxury, Frontend & Engineer Web Audio',
    },
    metrics: ['7-ACT TOUR', 'WEB AUDIO CM9', 'LIVING VIDEO'],
    summary: {
      en: 'A single-page haute-parfumerie showcase combining living cross-faded video playback (V0a–V5), automated 7-chapter film tour mode, particle overlays, and pure Web Audio API nocturnal synthesis.',
      id: 'Website komersial parfum mewah satu halaman berbasis narasi gulir sinematik dengan transisi video hidup (V0a–V5), mode Tur Kisah 7 bab otomatis, serta audio suasana malam prosedural.',
    },
    whyShowcase: {
      en: 'Luxury fragrance brand craft featuring living scroll video cross-fades, automated 7-chapter Tur Kisah mode, and adaptive low-pass underwater acoustics.',
      id: 'Standar brand luxury dengan mode Tur Kisah 7 bab otomatis, sintesis suara tetesan air, dan filter akustik bawah laut.',
    },
    features: {
      en: [
        'Living motion video playback (V0a–V5) with seamless scroll cross-fade and zero freeze frames.',
        'Automated 7-chapter "TUR KISAH" film mode with gliding camera & floating HUD controls.',
        'Pure Web Audio API nocturnal ambient chord (C minor 9th) + synthetic water-droplet SFX.',
        'Adaptive low-pass acoustic filter muffling sound dynamically during underwater chapters (Act 5–6).',
      ],
      id: [
        'Video V0a–V5 berputar hidup dan bertransisi mulus (cross-fade) mengikuti guliran tanpa freeze.',
        'Tombol TUR KISAH yang memutar perjalanan 7 bab otomatis layaknya film dengan HUD melayang.',
        'Alunan ambient malam hening (C minor 9th) & SFX tetesan air sintetis berbasis Web Audio API murni.',
        'Filter low-pass otomatis meredam suara saat menyelam ke dasar laut (Bab 5–6).',
      ],
    },
    stack: ['JavaScript', 'GSAP', 'Lenis', 'Canvas/WebGL'],
    liveUrl: 'https://moon-water.vercel.app',
    githubUrl: 'https://github.com/my-system/moon-water',
    media: {
      previewVideo: '/assets/portfolio/flagship/lunara-parfum-demo.mp4',
      coverImage: '/assets/portfolio/flagship/lunara-parfum-cover.jpg',
    },
  },
  {
    id: 'produk-cinematic',
    repoName: 'produk-cinematic',
    plateNumber: 'PLATE 04',
    title: 'Advan Workplus Air — 3D Exploded Showcase',
    subtitle: {
      en: 'Interactive 20-Component Hardware Breakdown (Blender PBR + Three.js)',
      id: 'Eksplorasi Produk 3D Interaktif 20 Komponen Terpisah (Blender PBR + Three.js)',
    },
    category: 'E-Commerce & Product',
    year: '2026',
    role: {
      en: '3D Technical Artist (Blender Python) & Three.js Product Engineer',
      id: '3D Technical Artist (Blender Python) & Engineer Produk Three.js',
    },
    metrics: ['20 3D PARTS', 'BLENDER BPY', 'THREE.JS PBR'],
    summary: {
      en: 'A procedural Blender Python (bpy) and Three.js interactive product showcase reconstructing the ultra-slim Advan Workplus Air laptop across 20 exploded PBR aluminum & optical components under 35k triangles.',
      id: 'Eksplorasi produk 3D interaktif dengan 20 komponen terpisah berorientasi exploded view, dibuat via skrip prosedural Blender Python (bpy), material PBR aluminium, dan ekspor GLB ke Three.js + GSAP.',
    },
    whyShowcase: {
      en: 'Demonstrates end-to-end 3D WebGL engineering paired with procedural Blender Python geometry modeling and optimized glTF/GLB delivery.',
      id: 'Memperlihatkan kemampuan 3D WebGL & Blender Python prosedural dengan budget poligon efisien, lengkap dengan live demo & video 3D.',
    },
    features: {
      en: [
        'True-to-millimeter chassis dimensions (312 × 218 × 16 mm) with 14.0-inch 16:10 active display.',
        '20 separate exploded components with per-part center-of-mass pivots and brushed aluminum PBR.',
        'Procedural Blender Python (bpy) generation exporting directly to optimized glTF/GLB (~25k–35k tris).',
        'GSAP scroll-synchronized camera orbits and exploded assembly animation in Three.js.',
      ],
      id: [
        'Dimensi presisi 312 × 218 × 16 mm dengan layar 14.0 inci rasio 16:10 dan bodi brushed aluminum.',
        '20 komponen terpisah dengan titik pivot pusat massa individu & hierarki Empty parent.',
        'Skrip prosedural Blender Python (bpy) dengan ekspor otomatis glTF/GLB (~25k–35k segitiga).',
        'Animasi exploded view interaktif berbasis Three.js + GSAP di browser.',
      ],
    },
    stack: ['HTML', 'Three.js', 'GSAP', 'Canvas/WebGL'],
    liveUrl: 'https://produk-cinematic.vercel.app',
    githubUrl: 'https://github.com/my-system/produk-cinematic',
    media: {
      previewVideo: '/assets/portfolio/flagship/advan-3d-clip-short.mp4',
      coverImage: '/assets/portfolio/flagship/advan-3d-cover.jpg',
      showcaseImage: '/assets/portfolio/flagship/advan-3d-showcase-1080p.png',
    },
  },
  {
    id: 'system-audit-v3',
    repoName: 'system-audit-v3',
    plateNumber: 'PLATE 05',
    title: 'Sentinel Audit Platform (System Audit V3)',
    subtitle: {
      en: 'Transaction Audit, Anomaly Detection & Operational Risk Command Center',
      id: 'Dashboard Audit Transaksi, Deteksi Anomali & Risiko Operasional',
    },
    category: 'Web App & System',
    year: '2026',
    role: {
      en: 'Full-Stack Architect, UI/UX Designer & Data Systems Engineer',
      id: 'Arsitek Full-Stack, Desainer UI/UX & Engineer Sistem Data',
    },
    metrics: ['PRISMA + ZOD', 'RBAC AUDIT', 'RECHARTS KPI'],
    summary: {
      en: 'The flagship third-generation digital audit platform empowering risk teams to monitor live transactions, triage critical/high/medium anomaly alerts, inspect relationship graphs, and generate compliance reports.',
      id: 'Platform audit digital generasi terbaru (V3) untuk memantau transaksi real-time, mendeteksi anomali, mengelola Alert Center multi-level risiko, investigasi graf, dan laporan kepatuhan dari satu pusat kontrol.',
    },
    whyShowcase: {
      en: 'Most mature production iteration of the Sentinel Audit suite—complete with RBAC auth, Prisma persistence, investigation graph, and live Vercel deployment.',
      id: 'Versi terbaru dan paling matang dari seri Sentinel Audit—lengkap dengan RBAC, Prisma, graf investigasi, dan live demo Vercel.',
    },
    features: {
      en: [
        'Real-time audit command center tracking transaction volume, fraud rate, alerts, and system health.',
        'Multi-tier Alert Center triaging Critical, High, Medium, and Low operational risk events.',
        'End-to-end modules for Transactions, Investigations, Relationship Graph, Reports, and Settings.',
        'Full Prisma database flow with Zod validation, seed data, authentication, and role-based access.',
      ],
      id: [
        'Dashboard audit real-time dengan KPI transaksi, fraud rate, alert, dan kesehatan sistem.',
        'Alert Center untuk memantau level risiko Critical, High, Medium, dan Low.',
        'Modul lengkap: Transaksi, Alert, Investigasi, Graf Relasi, Laporan, dan Pengaturan.',
        'Alur data lengkap berbasis Prisma, validasi Zod, autentikasi, dan role-based access control.',
      ],
    },
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Prisma', 'Zod', 'Recharts'],
    liveUrl: 'https://system-audit-v3.vercel.app',
    githubUrl: 'https://github.com/my-system/system-audit-v3',
    media: {
      coverImage: '/assets/portfolio/flagship/sentinel-audit-showcase-1080p.png',
      showcaseImage: '/assets/portfolio/flagship/saas-dashboard-preview.png',
    },
  },
  {
    id: 'company-hilirisasi',
    repoName: 'company-hilirisasi',
    plateNumber: 'PLATE 06',
    title: 'Nusa Meridian — Company Profile Hilirisasi',
    subtitle: {
      en: 'Industrial Downstreaming Corporate Portal with Motion & Gemini AI',
      id: 'Website Korporasi Hilirisasi Industri Modern dengan Motion & Gemini AI',
    },
    category: 'Company Profile & Editorial',
    year: '2026',
    role: {
      en: 'Lead Frontend Architect & Corporate UX Designer',
      id: 'Lead Frontend Architect & Desainer UX Korporasi',
    },
    metrics: ['NEXT.JS + MOTION', 'GEMINI AI', 'LIVE CORPORATE'],
    summary: {
      en: 'A modern institutional corporate profile for Indonesia’s industrial downstreaming sector—pairing refined editorial architecture, fluid Motion choreography, Zod-validated intake flows, and Gemini AI assistance.',
      id: 'Website korporasi hilirisasi industri modern berbasis Next.js, TypeScript, Motion, validasi Zod, serta integrasi kecerdasan Gemini AI untuk pengalaman informasi institusional yang kredibel.',
    },
    whyShowcase: {
      en: 'Executive-grade industrial corporate presence with bespoke motion showcase reel, live Vercel deployment, and Gemini AI integration.',
      id: 'Tampilan korporasi hilirisasi profesional lengkap dengan live demo Vercel, integrasi Gemini AI, dan video motion showcase khusus.',
    },
    features: {
      en: [
        'Institutional corporate storytelling tailored for industrial downstreaming & B2B stakeholders.',
        'Smooth compositor-accelerated Motion transitions built on Next.js & Tailwind CSS.',
        'Type-safe TypeScript + Zod form validation and integrated Gemini AI interaction layer.',
      ],
      id: [
        'Penceritaan korporasi institusional khusus sektor hilirisasi industri & mitra B2B.',
        'Transisi Motion halus terakselerasi compositor di atas Next.js & Tailwind CSS.',
        'Validasi data type-safe dengan TypeScript + Zod serta integrasi Gemini AI.',
      ],
    },
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Motion', 'Zod', 'Gemini AI'],
    liveUrl: 'https://company-hilirisasi.vercel.app',
    githubUrl: 'https://github.com/my-system/company-hilirisasi',
    media: {
      previewVideo: '/assets/portfolio/flagship/nusa-meridian-demo-short.mp4',
    },
  },
  {
    id: 'rebuildr',
    repoName: 'rebuildr',
    plateNumber: 'PLATE 07',
    title: 'REBUILDR AI — 60FPS Website Promo Engine',
    subtitle: {
      en: 'Autonomous URL-to-60FPS Promo Video & Reel Generator (CDP + FFmpeg)',
      id: 'Engine Otomatis Pengubah URL Website Menjadi Video Promosi 60 FPS',
    },
    category: 'Automation, Video & AI Tools',
    year: '2026',
    role: {
      en: 'Systems & Video Automation Engineer',
      id: 'Engineer Sistem & Otomasi Video',
    },
    metrics: ['CDP STREAMING', 'FFMPEG 60FPS', '8 AI AGENTS'],
    summary: {
      en: 'Transforms any live website URL into a broadcast-quality 60FPS promotional video, 1:1 studio card, or vertical reel in seconds via Chrome DevTools Protocol screencast streaming and real-time FFmpeg encoding.',
      id: 'Engine otomatis pengubah URL website live menjadi video promosi 60 FPS, kartu 1:1, dan reel mobile dalam hitungan detik melalui Chrome DevTools Protocol (CDP), 8 agen kursor AI, serta encoding FFmpeg.',
    },
    whyShowcase: {
      en: 'High-leverage AI & video systems engineering uniting CDP frame capture, async render queues, Lanczos-dithered GIF/MP4 pipelines, and 60fps demo output.',
      id: 'Karya rekayasa AI & otomasi tingkat lanjut dengan streaming CDP, antrean render asinkron, dan output demo 60 FPS.',
    },
    features: {
      en: [
        'Broadcast 16:9 MacBook Pro landscape and 1:1 Square Studio Card automated export presets.',
        'Uncompressed frame capture streamed via Chrome DevTools Protocol (CDP) screencast.',
        'Real-time 60FPS MP4 and Lanczos-dithered GIF encoding powered by system FFmpeg.',
        'Asynchronous render job queue with 8 synchronized AI cursor agents or Ghost Self-Building mode.',
      ],
      id: [
        'Preset ekspor otomatis 16:9 MacBook Pro Landscape dan 1:1 Square Studio Card.',
        'Penangkapan frame tak terkompresi via streaming screencast Chrome DevTools Protocol (CDP).',
        'Encoding real-time ke video MP4 60FPS tajam dan GIF Lanczos-dithered dengan FFmpeg.',
        'Antrean render asinkron aman memori dengan 8 agen kursor AI tersinkronisasi.',
      ],
    },
    stack: ['JavaScript', 'FFmpeg', 'WebGL', 'Chrome DevTools Protocol'],
    liveUrl: null,
    githubUrl: 'https://github.com/my-system/rebuildr',
    media: {
      previewVideo: '/assets/portfolio/flagship/rebuildr-ai-clip-short.mp4',
      coverImage: '/assets/portfolio/flagship/rebuildr-ai-showcase-1080p.png',
    },
  },
  {
    id: 'anime-style',
    repoName: 'anime-style',
    plateNumber: 'PLATE 08',
    title: 'Interactive Visual Novel Portfolio (Hyouka Edition)',
    subtitle: {
      en: 'Cursor Eye-Tracking, Ink Calligraphy & RPG Status Interactive Narrative',
      id: 'Portofolio Visual Novel Interaktif dengan Eye-Tracking Kursor & Status RPG',
    },
    category: 'Portfolio & Showcase',
    year: '2026',
    role: {
      en: 'Creative Frontend Developer & Interactive Narrative Designer',
      id: 'Creative Frontend Developer & Desainer Narasi Interaktif',
    },
    metrics: ['EYE TRACKING', 'INK CALLIGRAPHY', 'RPG STATUS UI'],
    summary: {
      en: 'A signature Visual Novel interactive portfolio inspired by the Hyouka blueprint—featuring SVG clip-path cursor eye-tracking, rotating ink-circle preloader, time-aware typewriter dialogue, and interactive RPG status cards.',
      id: 'Portofolio kreatif berkonsep Visual Novel mengacu pada cetak biru Hyouka—dengan tatapan mata reaktif mengikuti kursor (SVG clip-path), efek kuas tinta kaligrafi, dialog mesin tik adaptif waktu, dan kartu status RPG.',
    },
    whyShowcase: {
      en: 'Unmistakable artistic identity backed by live Vercel experience, full motion demo video, and tactile interactive narrative craft.',
      id: 'Sangat unik dan berkarakter kuat, dilengkapi live demo Vercel, video animasi lengkap, dan interaksi narasi yang hidup.',
    },
    features: {
      en: [
        'Rotating ink-brush circle preloader with sound-on / silent entry respecting browser autoplay.',
        'Smooth character eye-tracking following visitor cursor movement via SVG clip-path overlay.',
        'Visual novel typewriter dialogue bubbles with automatic time-of-day greetings.',
        'Interactive floating emoji reaction widget alongside 3D project shelf & metro timeline.',
      ],
      id: [
        'Animasi lingkaran tinta berputar dengan opsi masuk bersuara atau hening sesuai autoplay policy.',
        'Tatapan mata karakter mengikuti pergerakan kursor secara halus dengan SVG clip-path overlay.',
        'Gelembung dialog visual novel efek ketikan mesin tik dengan sapaan waktu otomatis.',
        'Widget reaksi emoji melayang interaktif lengkap dengan koleksi proyek 3D & linimasa metro.',
      ],
    },
    stack: ['JavaScript', 'Canvas/WebGL', 'SVG Clip-Path', 'Web Audio'],
    liveUrl: 'https://anime-style-tau.vercel.app',
    githubUrl: 'https://github.com/my-system/anime-style',
    media: {
      previewVideo: '/assets/portfolio/flagship/anime-vn-portfolio-demo.mp4',
      coverImage: '/assets/portfolio/flagship/anime-vn-cover.png',
      showcaseImage: '/assets/portfolio/flagship/cover-fastwork-16x9.png',
    },
  },
];

/**
 * TIER 2 — 10 Curated Specialist Projects (Business, SaaS, Statistics, AI & Showcase Archive).
 */
export const SPECIALIST_ARCHIVE: SpecialistProject[] = [
  {
    id: 'aspirasi-sehat',
    index: '01',
    repoName: 'Aspirasi-Sehat',
    title: 'Aspirasi Sehat — Rumah Sehat BAZNAS Palu',
    category: 'Web App & System',
    year: '2026',
    tagline: {
      en: 'QR-code visitor feedback, complaint routing & satisfaction rating system with real-time admin dashboard.',
      id: 'Sistem komplain, masukan & rating kepuasan pengunjung via QR Code dengan dashboard admin real-time.',
    },
    summary: {
      en: 'Real-world institutional feedback platform for Rumah Sehat BAZNAS Palu allowing patients to scan desk QR codes and submit service ratings into a live Supabase & Gemini AI admin console.',
      id: 'Sistem komplain, masukan, dan rating kepuasan pengunjung Rumah Sehat BAZNAS Palu via scan QR Code meja pendaftaran dilengkapi dashboard admin real-time.',
    },
    features: [
      'Desk QR-code intake workflow for zero-friction visitor ratings',
      'Real-time Supabase dashboard & Express API backend',
      'Gemini AI feedback triage & sentiment overview',
    ],
    stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'Motion', 'Supabase', 'Express', 'Gemini AI'],
    liveUrl: 'https://aspirasi-sehat.vercel.app',
    githubUrl: 'https://github.com/my-system/Aspirasi-Sehat',
  },
  {
    id: 'statlab',
    index: '02',
    repoName: 'porto-pemula',
    title: 'StatLab — Platform Analisis Data & Belajar Statistik',
    category: 'Web App & System',
    year: '2026',
    tagline: {
      en: 'No-code statistical hypothesis testing workspace with KaTeX formulas & automated academic interpretation.',
      id: 'Platform web analisis uji statistik tanpa coding lengkap dengan rumus KaTeX & interpretasi otomatis.',
    },
    summary: {
      en: 'All-in-one applied statistics platform uniting S.Stat methodology with Next.js: One-Sample t-Test, One-Way ANOVA with Tukey HSD post-hoc, formal H0 decisions, and 1-click thesis-ready Indonesian report copy.',
      id: 'Platform web all-in-one untuk mahasiswa dan peneliti: uji statistik tanpa coding (t-Test, ANOVA, Tukey HSD), rumus KaTeX, wizard pemilihan metode, dan salin 1-klik laporan skripsi baku.',
    },
    features: [
      'One-Sample t-Test & One-Way ANOVA (SS, df, MS, F, p, η²) + Tukey HSD Post-Hoc',
      'Formal H0 rejection decisions paired with plain-language explanations',
      '4-step statistical method recommendation wizard & 1-click thesis report template',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Recharts', 'KaTeX'],
    liveUrl: 'https://porto-pemula.vercel.app',
    githubUrl: 'https://github.com/my-system/porto-pemula',
  },
  {
    id: 'e-commerse',
    index: '03',
    repoName: 'e-commerse',
    title: 'E-Commerce Marketplace & Seller/Admin Dashboard',
    category: 'E-Commerce & Product',
    year: '2026',
    tagline: {
      en: 'Full-stack marketplace with responsive product catalog, cart checkout flow & role-based Seller/Admin suites.',
      id: 'Marketplace modern dengan katalog produk, cart flow, serta role-based dashboard admin & seller (Next.js + Prisma).',
    },
    summary: {
      en: 'End-to-end digital commerce architecture uniting searchable multi-filter storefront browsing, wishlist & cart checkout, Prisma persistence, and dual Seller/Admin management consoles.',
      id: 'Platform marketplace modern dengan katalog produk responsif, filter harga/kategori/rating, cart flow, autentikasi role-based, serta dashboard manajemen admin dan seller.',
    },
    features: [
      'Responsive storefront with search, category, price range, rating & sort controls',
      'Dedicated Admin & Seller dashboards backed by Prisma, Zod & Recharts/Chart.js',
      'Wishlist, cart state management, and role-based product operations',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Framer Motion', 'Prisma', 'Zod', 'Recharts', 'Chart.js'],
    liveUrl: 'https://e-commerse-omega.vercel.app',
    githubUrl: 'https://github.com/my-system/e-commerse',
  },
  {
    id: 'btn-housing-website',
    index: '04',
    repoName: 'btn-housing-website',
    title: 'Graha Asri Residence — Properti & KPR BTN',
    category: 'Web App & System',
    year: '2026',
    tagline: {
      en: 'Multi-page commercial housing portal with unit catalog & subsidized KPR BTN mortgage simulation.',
      id: 'Website properti multi-page untuk perumahan subsidi & simulasi KPR BTN (Next.js + Framer Motion).',
    },
    summary: {
      en: 'Commercial real estate web platform presenting subsidized residential unit types (/tipe-rumah), mortgage calculation workflows, and clean conversion architecture built on Next.js App Router.',
      id: 'Website properti komersial multi-page untuk perumahan subsidi Graha Asri Residence lengkap dengan katalog tipe rumah dan simulasi cicilan KPR BTN.',
    },
    features: [
      'Next.js App Router multi-page architecture & dedicated unit type views',
      'Interactive KPR BTN mortgage estimator & lead inquiry flow',
      'Fluid Framer Motion transitions & mobile-first conversion layout',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Framer Motion'],
    liveUrl: 'https://btn-housing-website.vercel.app',
    githubUrl: 'https://github.com/my-system/btn-housing-website',
    media: {
      coverImage: '/assets/portfolio/specialist/btn-housing-cover.png',
    },
  },
  {
    id: 'apotheca',
    index: '05',
    repoName: 'Apotheca',
    title: 'Apotheca — Apotek Sehat Bersama',
    category: 'Web App & System',
    year: '2026',
    tagline: {
      en: 'AI-assisted pharmacy portal featuring medicine catalog, stock verification, consultation & operations dashboard.',
      id: 'Katalog obat, cek ketersediaan, konsultasi apoteker & dashboard manajemen farmasi berbasis AI.',
    },
    summary: {
      en: 'Healthcare vertical application for Apotek Sehat Bersama combining searchable pharmaceutical inventory, real-time stock checks, pharmacist consultations, and Gemini AI guidance.',
      id: 'Website resmi Apotek Sehat Bersama dengan katalog obat lengkap, cek ketersediaan stok, konsultasi apoteker, dan dashboard manajemen farmasi berbasis Gemini AI.',
    },
    features: [
      'Searchable medicine catalog with real-time stock availability checks',
      'AI-augmented pharmacist consultation workflow (Express + Gemini AI)',
      'Clean clinical dashboard for pharmacy inventory administration',
    ],
    stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'Motion', 'Express', 'Gemini AI'],
    liveUrl: 'https://apotheca-six.vercel.app',
    githubUrl: 'https://github.com/my-system/Apotheca',
  },
  {
    id: 'recap-studio',
    index: '06',
    repoName: 'RECAP-STUDIO',
    title: '2026 Yearly Recap — Beat Sync Video Studio',
    category: 'Automation, Video & AI Tools',
    year: '2026',
    tagline: {
      en: 'Browser-based 9:16 UHD beat-synced video recap generator exporting directly to CapCut & Premiere Pro.',
      id: 'Aplikasi web pembuat video recap 9:16 tersinkronisasi beat musik dengan ekspor proyek CapCut/Premiere.',
    },
    summary: {
      en: 'Self-contained HTML5 Canvas + Web Audio API creative studio assembling 73 beat-locked vertical 1080×1920 clips across 12 months with drag-and-drop reordering and NLE project export.',
      id: 'Aplikasi web mandiri (HTML5 Canvas + Web Audio API) untuk menyusun 73 klip recap vertikal 9:16 (1080×1920) tersinkronisasi beat musik dengan drag-and-drop batch upload dan ekspor CapCut/Premiere.',
    },
    features: [
      '73 beat-synchronized clip slots across Intro Hold + 12 monthly anchor/flash sequences',
      'Direct desktop drag-and-drop batch media upload & instant slot swapping',
      'Direct video rendering plus project export for CapCut, Final Cut Pro & Premiere Pro',
    ],
    stack: ['HTML', 'Tailwind CSS', 'Canvas/WebGL', 'Web Audio API'],
    liveUrl: 'https://beatsync-nine.vercel.app',
    githubUrl: 'https://github.com/my-system/RECAP-STUDIO',
  },
  {
    id: 'autosync-video',
    index: '07',
    repoName: 'AutoSync-Video',
    title: 'AutoSync Video — Vertical Video & Karaoke AI',
    category: 'Automation, Video & AI Tools',
    year: '2026',
    tagline: {
      en: '1-click Python + FFmpeg + Groq Whisper pipeline for 9:16 vertical cuts & kinetic word-level subtitles.',
      id: 'Engine Python + FFmpeg + Groq Whisper untuk otomasi edit video vertikal 9:16 & takarir kinetik 1-klik.',
    },
    summary: {
      en: 'End-to-end post-production automation engine analyzing acoustic breath silences (-35dB), extracting millisecond word timestamps via Groq Whisper Large-v3, and rendering kinetic karaoke captions via FFmpeg.',
      id: 'Engine otomasi pascaproduksi video vertikal (TikTok/Reels/Shorts) 1-klik: deteksi jeda napas akustik (-35dB), transkripsi presisi milidetik Groq Whisper Large-v3, dan takarir kinetik via FFmpeg.',
    },
    features: [
      'Acoustic breath silence detection (silencedetect at -35dB) for natural scene cuts',
      '0.5s Groq Whisper Large-v3 & Gemini Audio STT with millisecond word timestamps',
      'High-contrast kinetic karaoke subtitle rendering via FFmpeg ffconcat stream',
    ],
    stack: ['Python', 'FFmpeg', 'Groq Whisper', 'Gemini Audio'],
    liveUrl: null,
    githubUrl: 'https://github.com/my-system/AutoSync-Video',
  },
  {
    id: 'layer-cut',
    index: '08',
    repoName: 'layer-cut',
    title: 'LayerCut AI — Image Layer Extractor',
    category: 'Automation, Video & AI Tools',
    year: '2026',
    tagline: {
      en: 'Full-stack AI image layer segmentation workspace (Next.js + FastAPI + SAM-2 + ZIP export).',
      id: 'Aplikasi pemisah layer gambar berbasis AI (Next.js + FastAPI + SAM-2 segmentation + ekspor ZIP).',
    },
    summary: {
      en: 'Full-stack AI image decomposition MVP pairing a Next.js upload/preview studio with a Python FastAPI backend orchestrating Replicate SAM-2 segmentation, local fallback, and instant transparent layer ZIP exports.',
      id: 'Aplikasi full-stack pemisah layer gambar berbasis AI memadukan workspace Next.js dan backend FastAPI dengan segmentasi SAM-2 serta ekspor seluruh layer ke berkas ZIP.',
    },
    features: [
      'Next.js workspace UI for image upload, live extraction progress & layer inspection',
      'Python FastAPI backend running Replicate SAM-2 with resilient local fallback',
      'One-click transparent PNG layer bundle ZIP export',
    ],
    stack: ['Python', 'FastAPI', 'Next.js', 'SAM-2 AI'],
    liveUrl: null,
    githubUrl: 'https://github.com/my-system/layer-cut',
    media: {
      coverImage: '/assets/portfolio/specialist/layer-cut-preview.jpg',
    },
  },
  {
    id: 'create-port2',
    index: '09',
    repoName: 'create-port2',
    title: 'Cinema Director 35mm Portfolio',
    category: 'Portfolio & Showcase',
    year: '2026',
    tagline: {
      en: '35mm anamorphic film-director themed portfolio featuring interactive filmstrip, GSAP, Lenis & Gemini AI.',
      id: 'Portofolio bertema sutradara film 35mm anamorphic dengan filmstrip interaktif, GSAP & Lenis.',
    },
    summary: {
      en: 'Anamorphic 35mm cinema showcase edition complete with lens-aperture intro video, interactive filmstrip reel stage, dossier modals, clapperboard contact desk, and director’s-cut overlay.',
      id: 'Edisi portofolio bertema sutradara film 35mm anamorphic dengan intro lensa sinema, panggung filmstrip interaktif, modal dossier, kontak clapperboard, dan overlay Director’s Cut.',
    },
    features: [
      '35mm anamorphic lens intro sequence & interactive horizontal filmstrip stage',
      'GSAP + Lenis + Motion choreography across selected works & dossier modals',
      'Clapperboard booking desk & Director’s Cut annotation overlay',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'GSAP', 'Motion', 'Lenis', 'Gemini AI'],
    liveUrl: 'https://create-port2.vercel.app',
    githubUrl: 'https://github.com/my-system/create-port2',
    media: {
      coverImage: '/assets/portfolio/specialist/cinema-02-hero.png',
      previewVideo: '/assets/portfolio/specialist/cinema-intro-enter.mp4',
    },
  },
  {
    id: 'cinematic-real-estate',
    index: '10',
    repoName: 'cinematic-real-estate',
    title: 'AETHER — Cinematic Interactive Real Estate',
    category: 'Cinematic & Interactive Web',
    year: '2026',
    tagline: {
      en: 'Luxury architectural property explorer with 9 cinematic scenes, Drone HUD, day/night toggle & Three.js.',
      id: 'Eksplorasi properti mewah dengan 9 adegan sinematik, Drone HUD, toggle siang/malam & Three.js.',
    },
    summary: {
      en: 'Not a static brochure—a living architectural web world built with 9 lerp-inertia scenes, live Drone HUD telemetry (altitude/GPS), scene minimap, weather day/night switching, and Three.js WebGL.',
      id: 'Eksplorasi dunia properti mewah interaktif dengan 9 adegan gulir inersia, Drone HUD (ketinggian & GPS), minimap adegan, toggle cuaca siang/malam, dan Three.js WebGL.',
    },
    features: [
      '9 cinematic property scenes driven by lerp-inertia scroll & global progress minimap',
      'Interactive Drone HUD telemetry (altitude, GPS coordinates) & day/night lighting toggle',
      'Custom magnetic cursor ring follower built on Next.js, Three.js, GSAP & Lenis',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Three.js', 'GSAP', 'Framer Motion', 'Lenis', 'WebGL'],
    liveUrl: null,
    githubUrl: 'https://github.com/my-system/cinematic-real-estate',
  },
];

export const CAPABILITY_COLUMNS: CapabilityColumn[] = [
  {
    number: '01',
    title: 'Cinematic & Interactive Web',
    subtitle: {
      en: 'WebGL & Three.js · GSAP ScrollTrigger · Lenis · Procedural Audio',
      id: 'WebGL & Three.js · GSAP ScrollTrigger · Lenis · Web Audio',
    },
    description: {
      en: 'Crafting agency-grade interactive brand flagships, 3D exploded hardware showcases (Blender PBR + Three.js), fluid shaders, and 60fps scroll films calibrated for modern browsers.',
      id: 'Merancang website merek sinematik kelas agensi, pameran produk 3D exploded (Blender PBR + Three.js), simulasi fluida WebGL, serta narasi gulir 60fps yang halus di semua perangkat.',
    },
    deliverables: {
      en: [
        'WebGL fluid dynamics, Three.js 3D product viewers & Blender glTF pipelines',
        'GSAP ScrollTrigger, Lenis inertia scroll & compositor-only Motion systems',
        'Living motion video storytelling & procedural Web Audio soundscapes',
      ],
      id: [
        'Simulasi fluida WebGL, penampil produk 3D Three.js & pipeline Blender glTF',
        'Koreografi GSAP ScrollTrigger, Lenis & Motion terakselerasi compositor',
        'Narasi video hidup berbasis guliran & soundscape Web Audio prosedural',
      ],
    },
  },
  {
    number: '02',
    title: 'Full-Stack Business & SaaS',
    subtitle: {
      en: 'Next.js & TypeScript · Supabase & Prisma · Role-Based Dashboards',
      id: 'Next.js & TypeScript · Supabase & Prisma · Dashboard Role-Based',
    },
    description: {
      en: 'Engineering production-ready operational systems—from transaction audit platforms and multi-role e-commerce marketplaces to healthcare, housing, and institutional portals.',
      id: 'Membangun aplikasi bisnis dan SaaS siap produksi—mulai dari platform audit transaksi dan marketplace multi-peran hingga portal kesehatan, properti, dan profil korporasi hilirisasi.',
    },
    deliverables: {
      en: [
        'Next.js App Router, React, TypeScript & Tailwind CSS design systems',
        'Prisma / Supabase relational schemas, Zod validation & RBAC security',
        'Executive Recharts/Chart.js dashboards & real-time operational consoles',
      ],
      id: [
        'Arsitektur produksi Next.js App Router, React, TypeScript & Tailwind CSS',
        'Skema database Prisma / Supabase, validasi Zod & kontrol akses RBAC',
        'Dashboard eksekutif Recharts/Chart.js & konsol operasional real-time',
      ],
    },
  },
  {
    number: '03',
    title: 'Applied Statistics, AI & Automation',
    subtitle: {
      en: 'Statistician (S.Stat) · Python & FFmpeg · Gemini AI Pipelines',
      id: 'Statistisi (S.Stat) · Python & FFmpeg · Pipeline Gemini AI',
    },
    description: {
      en: 'Bridging formal statistical modeling with autonomous AI & media engineering—building no-code hypothesis testing tools, CDP-to-FFmpeg 60fps video engines, and SAM-2/Whisper automation.',
      id: 'Memadukan fondasi statistika formal dengan rekayasa AI & otomasi media—membangun platform uji statistik tanpa coding, engine video 60fps CDP+FFmpeg, hingga segmentasi SAM-2 & Whisper.',
    },
    deliverables: {
      en: [
        'Statistical inference workspaces (t-Test, ANOVA, Tukey HSD, KaTeX reporting)',
        'Autonomous 60fps video & reel rendering pipelines (Python, FFmpeg, CDP)',
        'Gemini AI, Groq Whisper STT & FastAPI/SAM-2 computer-vision workflows',
      ],
      id: [
        'Platform inferensi statistika (t-Test, ANOVA, Tukey HSD, laporan KaTeX)',
        'Pipeline otomasi render video 60fps & reel vertikal (Python, FFmpeg, CDP)',
        'Integrasi Gemini AI, Groq Whisper STT & alur visi komputer FastAPI/SAM-2',
      ],
    },
  },
];

export const CORE_TECH_STACK = [
  'Next.js',
  'TypeScript',
  'React',
  'Tailwind CSS',
  'Three.js / WebGL',
  'GSAP & Lenis',
  'Supabase & Prisma',
  'Python & FFmpeg',
  'Gemini AI',
  'Recharts',
] as const;

export const PROFILE_MILESTONES = [
  {
    period: '2026',
    title: {
      en: 'Creative Web Architect, Full-Stack & AI Systems Builder (18 Curated Shipped Works)',
      id: 'Arsitek Web Kreatif, Full-Stack & Pembangun Sistem AI (18 Karya Terkurasi)',
    },
    detail: {
      en: 'Shipped 8 flagship productions (Waroeng Kopi Sedap, ZERO HOUR, LUNARA, Advan 3D, Sentinel Audit V3, Nusa Meridian, REBUILDR AI, Hyouka VN) alongside 10 specialist SaaS, statistics & AI tools.',
      id: 'Merilis 8 produksi flagship (Waroeng Kopi Sedap, ZERO HOUR, LUNARA, Advan 3D, Sentinel Audit V3, Nusa Meridian, REBUILDR AI, Hyouka VN) bersama 10 aplikasi spesialis SaaS, statistik & AI.',
    },
  },
  {
    period: '2023–2025',
    title: {
      en: 'Interactive Frontend Developer, UI/UX & Media Automation Engineer',
      id: 'Interactive Frontend Developer, UI/UX & Engineer Otomasi Media',
    },
    detail: {
      en: 'Built institutional client platforms (Rumah Sehat BAZNAS Palu, Graha Asri BTN, Apotheca), WebGL/Blender 3D showcases, and automated Python/FFmpeg broadcast video pipelines.',
      id: 'Membangun sistem klien nyata (Rumah Sehat BAZNAS Palu, Graha Asri BTN, Apotheca), showcase 3D WebGL/Blender, dan pipeline video otomatis Python/FFmpeg.',
    },
  },
  {
    period: '2020–2024',
    title: {
      en: 'S.Stat (Bachelor of Applied Statistics) — Universitas Tadulako',
      id: 'S.Stat (Sarjana Statistika) — Universitas Tadulako',
    },
    detail: {
      en: 'Formal academic grounding in statistical inference, experimental design, ANOVA, anomaly detection, and quantitative decision systems—applied directly in StatLab & Sentinel Audit.',
      id: 'Fondasi akademik kuat dalam inferensi statistika, desain eksperimen, ANOVA, deteksi anomali, dan sistem keputusan kuantitatif—diterapkan nyata pada StatLab & Sentinel Audit.',
    },
  },
] as const;

export const COMMISSION_SERVICES = [
  { id: 'uiux-cro', en: 'UI/UX & Cinematic WebGL', idLabel: 'UI/UX & WebGL Sinematik' },
  { id: 'creative-web', en: '3D Showcase & Brand Film Web', idLabel: 'Showcase 3D & Web Merek' },
  { id: 'bi-analytics', en: 'SaaS Dashboard & Statistics', idLabel: 'Dashboard SaaS & Statistika' },
  { id: 'full-product', en: 'AI & Video Automation Pipeline', idLabel: 'Otomasi AI & Video' },
] as const;

export const BUDGET_BRACKETS = [
  '$3K – $7K',
  '$7K – $15K',
  '$15K – $30K',
  'RETAINER / CUSTOM',
] as const;

export type CommissionServiceId = (typeof COMMISSION_SERVICES)[number]['id'];
export type BudgetBracket = (typeof BUDGET_BRACKETS)[number];
