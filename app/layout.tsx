import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Yusuf — The Architect's Monograph",
  description:
    'Interactive architectural monograph portfolio for Yusuf — UI/UX Designer, Creative Frontend Developer & Statistician (B.Stat) based in Palu, Indonesia serving global B2B clients.',
  openGraph: {
    title: "Yusuf — The Architect's Monograph",
    description:
      'Bridging statistical precision and visual craft through digital systems, interactive WebGL monographs, and bespoke interfaces.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Yusuf — The Architect's Monograph",
    description:
      'Interactive architectural monograph portfolio for Yusuf — UI/UX Designer, Creative Frontend Developer & Statistician (B.Stat).',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#F5F2EA] text-[#1C1B19] font-sans antialiased selection:bg-[#9A7B4F]/20 selection:text-[#1C1B19]"
      >
        {children}
      </body>
    </html>
  );
}
