import React from 'react';
import { MonographShell } from '@/components/MonographShell';
import type { Locale } from '@/lib/monograph-data';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const autostart = params.autostart === '1' || params.autostart === 'true';
  const locale: Locale = params.lang === 'id' ? 'id' : 'en';

  return (
    <MonographShell
      initialAutostart={autostart}
      initialLocale={locale}
    />
  );
}
