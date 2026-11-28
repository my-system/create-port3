'use client';

import React from 'react';
import { motion } from 'motion/react';
import { FOLIO_TABS, type FolioId } from '@/lib/monograph-data';

interface IndexTabsProps {
  activeFolio: FolioId;
  onSelectFolio: (id: FolioId) => void;
  entered: boolean;
  variant: 'mobile' | 'desktop';
}

/**
 * Signature staggered physical paper Index Tabs on desktop right edge
 * + sleek compact horizontal sticky paper-tab strip on mobile (<1024px).
 */
export function IndexTabs({
  activeFolio,
  onSelectFolio,
  entered,
  variant,
}: IndexTabsProps) {
  if (variant === 'mobile') {
    return (
      <nav
        aria-label="Monograph Folios"
        className="lg:hidden sticky top-0 z-30 w-full bg-[#F4F0E5] border-b border-[#1A1917]/25 px-3 py-2"
      >
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex items-center gap-1.5 overflow-x-auto monograph-scroll"
        >
          {FOLIO_TABS.map((tab) => {
            const isActive = tab.id === activeFolio;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectFolio(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] tracking-[0.1em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#FAF8F2] text-[#1A1917] font-semibold border border-[#1A1917]/30 border-b-2 border-b-[#D95D24]'
                    : 'bg-[#ECE7DA]/80 text-[#5A564E] border border-[#1A1917]/15 hover:text-[#1A1917]'
                }`}
              >
                <span className={isActive ? 'text-[#D95D24]' : 'text-[#5A564E]'}>
                  {tab.number}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Monograph Folio Index Tabs"
      className="hidden lg:flex flex-col justify-start gap-2.5 pt-7 shrink-0 z-20 -ml-[1px]"
    >
      <div role="tablist" aria-orientation="vertical" className="flex flex-col gap-2.5">
        {FOLIO_TABS.map((tab, index) => {
          const isActive = tab.id === activeFolio;
          return (
            <motion.button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`${tab.number} ${tab.label}`}
              onClick={() => onSelectFolio(tab.id)}
              initial={{ opacity: 0, x: -16 }}
              animate={
                entered
                  ? { opacity: 1, x: isActive ? 4 : 0 }
                  : { opacity: 0, x: -16 }
              }
              transition={{
                duration: 0.35,
                delay: entered ? index * 0.06 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group relative flex items-center justify-center py-4 w-11 cursor-pointer select-none border border-l-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#D95D24] ${
                isActive
                  ? 'bg-[#F7F4EC] border-[#1A1917]/45 text-[#1A1917] monograph-tab-shadow z-10'
                  : 'bg-[#ECE6D8]/92 border-[#1A1917]/25 text-[#5A564E] hover:bg-[#F5F1E6] hover:text-[#1A1917]'
              }`}
            >
              {/* Crisp burnt-terracotta registration bar along the active tab's inner edge */}
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-1.5 transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#D95D24]'
                    : 'bg-transparent group-hover:bg-[#D95D24]/35'
                }`}
              />

              {/* Vertical rotated archival monospace label */}
              <span className="writing-vertical-rl font-mono text-[10px] font-medium tracking-[0.14em] uppercase whitespace-nowrap pl-1">
                <span className={isActive ? 'text-[#D95D24] font-semibold' : ''}>
                  {tab.number}
                </span>{' '}
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
