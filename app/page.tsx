import React from 'react';
import { MonographShell } from '@/components/MonographShell';
import { FOLIO_TABS, type FolioId } from '@/lib/monograph-data';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const autostart = params.autostart === '1' || params.autostart === 'true';
  const rawFolio = typeof params.folio === 'string' ? params.folio : 'index';
  const validFolio = FOLIO_TABS.some((t) => t.id === rawFolio)
    ? (rawFolio as FolioId)
    : 'index';

  return <MonographShell initialAutostart={autostart} initialFolio={validFolio} />;
}
