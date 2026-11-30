'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Locale } from '@/lib/monograph-data';
import { getMarginNoteById } from '@/lib/margin-notes';

interface MarginNoteProps {
  visible: boolean;
  noteId: string;
  locale: Locale;
}

/**
 * Responsive (< xl) inline fallback for Curatorial Margin Notes.
 * On desktop xl+ screens, MarginNotesOverlay renders these annotations
 * in the outer left/right margins with SVG leader lines and zero layout shift.
 */
export function MarginNote({ visible, noteId, locale }: MarginNoteProps) {
  const def = getMarginNoteById(noteId);
  if (!def) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          data-testid={`margin-note-inline-${def.index}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="xl:hidden relative flex items-start gap-3 border-t border-[#9A7B4F]/45 pt-2.5 text-[#9A7B4F]"
        >
          <svg
            aria-hidden="true"
            width="22"
            height="14"
            viewBox="0 0 22 14"
            fill="none"
            className="mt-1 shrink-0"
          >
            <circle cx="3.5" cy="7" r="2.5" stroke="#9A7B4F" strokeWidth="1" fill="#F5F2EA" />
            <path d="M6 7 H21" stroke="#9A7B4F" strokeWidth="1" strokeOpacity="0.7" />
          </svg>
          <div className="min-w-0">
            <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9A7B4F]">
              § {def.index} · {def.title[locale]}
            </div>
            <p className="mt-1 font-serif italic text-[13.5px] leading-relaxed text-[#83663E]">
              {def.body[locale]}
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
