'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import {
  MEDIA_ASSETS,
  STUDIO_PROFILE,
  TOC_ITEMS,
  type Locale,
} from '@/lib/monograph-data';
import { MarginNote } from './MarginNote';
import { soundEngine } from '@/lib/sound-engine';

interface ActHeroProps {
  locale: Locale;
  marginNotesOn: boolean;
  revealed: boolean;
  forcedHoveredIndex?: number | null;
  onJumpToSection: (sectionId: string) => void;
  onOpenShowreel: () => void;
}

const EASE_EDITORIAL: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_RULE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ActHero({
  locale,
  marginNotesOn,
  revealed,
  forcedHoveredIndex = null,
  onJumpToSection,
  onOpenShowreel,
}: ActHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredIndex, setHoveredIndex] = useState<number>(0);
  const resolvedHoverIndex =
    forcedHoveredIndex !== null ? forcedHoveredIndex : hoveredIndex;
  const activePreview = TOC_ITEMS[resolvedHoverIndex] ?? TOC_ITEMS[0];

  const headlineLines = [
    {
      text: 'Yusuf, S.Stat —',
      className: 'block',
      delay: 0.16,
      shimmer: false,
    },
    {
      text: 'Creative Developer,',
      className: 'block italic pr-[0.08em] text-[#1C1B19]/92',
      delay: 0.31,
      shimmer: true,
    },
    {
      text: 'UI/UX & Full-Stack.',
      className: 'block',
      delay: 0.46,
      shimmer: false,
    },
  ] as const;

  return (
    <section
      id="act-index"
      aria-labelledby="hero-title"
      data-testid="act-hero-section"
      data-hero-revealed={revealed ? 'true' : 'false'}
      className="relative border-b border-[#1C1B19]/[0.14] py-14 sm:py-20 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
        {/* Left Column (~55% -> 7 cols): Archival Letterpress Title Page */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div data-margin-anchor="hero-title">
            {/* Architectural Brass Drafting Rule Sweep + Kicker Wipe */}
            <div className="flex items-center gap-3.5">
              <motion.span
                aria-hidden="true"
                initial={
                  prefersReducedMotion
                    ? { scaleX: 1, opacity: 1 }
                    : { scaleX: 0, opacity: 0.2 }
                }
                animate={
                  revealed
                    ? { scaleX: 1, opacity: 1 }
                    : prefersReducedMotion
                      ? { scaleX: 1, opacity: 0 }
                      : { scaleX: 0, opacity: 0.2 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.78,
                  delay: 0.04,
                  ease: EASE_RULE,
                }}
                className="h-px w-8 origin-left bg-[#9A7B4F] shrink-0"
              />

              <motion.p
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        clipPath: 'inset(0% 100% 0% 0%)',
                        letterSpacing: '0.28em',
                      }
                }
                animate={
                  revealed
                    ? prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                          letterSpacing: '0.2em',
                        }
                    : prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          clipPath: 'inset(0% 100% 0% 0%)',
                          letterSpacing: '0.28em',
                        }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.82,
                  delay: 0.1,
                  ease: EASE_EDITORIAL,
                }}
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]"
              >
                CURATED PORTFOLIO MONOGRAPH · 18 WORKS · 2026
              </motion.p>
            </div>

            {/* Masked Baseline Letterpress Display Title with Ink-Settle Focus */}
            <h1
              id="hero-title"
              className="mt-6 font-serif font-normal tracking-[-0.02em] text-[#1C1B19] text-balance"
              style={{
                fontSize: 'clamp(2.75rem, 5vw, 4.5rem)',
                lineHeight: 1.06,
              }}
            >
              {headlineLines.map((line) => (
                <span
                  key={line.text}
                  className="relative block overflow-hidden py-[0.07em] -my-[0.07em]"
                >
                  <motion.span
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            y: '112%',
                            rotate: 1.15,
                            opacity: 0,
                            filter: 'blur(4px)',
                          }
                    }
                    animate={
                      revealed
                        ? prefersReducedMotion
                          ? { opacity: 1 }
                          : {
                              y: '0%',
                              rotate: 0,
                              opacity: 1,
                              filter: 'blur(0px)',
                            }
                        : prefersReducedMotion
                          ? { opacity: 0 }
                          : {
                              y: '112%',
                              rotate: 1.15,
                              opacity: 0,
                              filter: 'blur(4px)',
                            }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.22 : 0.94,
                      delay: prefersReducedMotion ? 0 : line.delay,
                      ease: EASE_EDITORIAL,
                    }}
                    style={{
                      transformOrigin: '0% 100%',
                      willChange: 'transform, opacity, filter',
                    }}
                    className={line.className}
                  >
                    {line.text}
                  </motion.span>

                  {/* Subtle warm sunlit paper sheen sweeping once across the italic line */}
                  {line.shimmer && !prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-110%', opacity: 0 }}
                      animate={
                        revealed
                          ? { x: '125%', opacity: [0, 0.55, 0] }
                          : { x: '-110%', opacity: 0 }
                      }
                      transition={{
                        duration: 1.05,
                        delay: 0.68,
                        ease: EASE_RULE,
                      }}
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(201,170,113,0.22) 50%, transparent 100%)',
                      }}
                    />
                  )}
                </span>
              ))}
            </h1>

            {/* Ink-Wipe Editorial Lead Copy */}
            <motion.p
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: 16,
                      clipPath: 'inset(0% 0% 100% 0%)',
                      filter: 'blur(2.5px)',
                    }
              }
              animate={
                revealed
                  ? prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: 0,
                        clipPath: 'inset(0% 0% 0% 0%)',
                        filter: 'blur(0px)',
                      }
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 16,
                        clipPath: 'inset(0% 0% 100% 0%)',
                        filter: 'blur(2.5px)',
                      }
              }
              transition={{
                duration: prefersReducedMotion ? 0.22 : 0.86,
                delay: prefersReducedMotion ? 0.05 : 0.62,
                ease: EASE_EDITORIAL,
              }}
              className="mt-7 max-w-[48ch] font-sans text-[16px] leading-[1.65] text-[#5C5852]"
            >
              {locale === 'en'
                ? 'Crafting cinematic WebGL & 3D product experiences, full-stack SaaS & audit systems, and Python/AI video pipelines—grounded in applied statistical rigor.'
                : 'Merancang website sinematik WebGL & 3D interaktif, sistem SaaS & audit full-stack, serta pipeline otomasi video AI—berlandaskan ketepatan statistika terapan.'}
            </motion.p>

            {/* Staggered Primary, Showreel & Commission Architectural CTAs */}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={
                  revealed
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 12 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.65,
                  delay: prefersReducedMotion ? 0.08 : 0.8,
                  ease: EASE_EDITORIAL,
                }}
                onClick={() => {
                  soundEngine.playPaperRustle();
                  onJumpToSection('act-plates');
                }}
                className="inline-flex items-center gap-2 bg-[#1C1B19] px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F5F2EA] transition-colors duration-200 hover:bg-[#9A7B4F] whitespace-nowrap cursor-pointer"
              >
                <span>
                  {locale === 'en'
                    ? 'Explore 8 Flagships'
                    : 'Lihat 8 Karya Utama'}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                data-testid="hero-showreel-button"
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={
                  revealed
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 12 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.65,
                  delay: prefersReducedMotion ? 0.1 : 0.89,
                  ease: EASE_EDITORIAL,
                }}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onOpenShowreel();
                }}
                className="inline-flex items-center gap-2 border border-[#1C1B19] px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1C1B19] transition-colors duration-200 hover:border-[#9A7B4F] hover:text-[#9A7B4F] whitespace-nowrap cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === 'en' ? '30s Showreel' : 'Showreel 30s'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                animate={
                  revealed
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 12 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.65,
                  delay: prefersReducedMotion ? 0.12 : 0.98,
                  ease: EASE_EDITORIAL,
                }}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  onJumpToSection('act-commission');
                }}
                className="inline-flex items-center gap-1.5 border-b border-[#9A7B4F] px-1 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#9A7B4F] transition-colors duration-200 hover:border-[#1C1B19] hover:text-[#1C1B19] whitespace-nowrap cursor-pointer"
              >
                <span>{locale === 'en' ? 'Commission' : 'Komisi'}</span>
              </motion.button>
            </div>
          </div>

          {/* Author Studio Portrait Lockup with Drawn Hairline Divider & Photographic Print Reveal */}
          <div className="relative mt-11 pt-5">
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
              animate={revealed ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.88,
                delay: prefersReducedMotion ? 0 : 0.92,
                ease: EASE_RULE,
              }}
              className="absolute top-0 left-0 right-0 h-px origin-left bg-[#1C1B19]/[0.14]"
            />

            <motion.div
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
              }
              animate={
                revealed
                  ? { opacity: 1, y: 0 }
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 10 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.72,
                delay: prefersReducedMotion ? 0.12 : 1.0,
                ease: EASE_EDITORIAL,
              }}
              className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5">
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          clipPath: 'inset(100% 0% 0% 0%)',
                          scale: 1.08,
                        }
                  }
                  animate={
                    revealed
                      ? prefersReducedMotion
                        ? { opacity: 1 }
                        : {
                            clipPath: 'inset(0% 0% 0% 0%)',
                            scale: 1,
                          }
                      : prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            clipPath: 'inset(100% 0% 0% 0%)',
                            scale: 1.08,
                          }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : 0.78,
                    delay: prefersReducedMotion ? 0.1 : 1.02,
                    ease: EASE_EDITORIAL,
                  }}
                  className="relative h-12 w-12 shrink-0 overflow-hidden border border-[#1C1B19]/25 bg-[#EAE5D9]"
                >
                  <Image
                    src={MEDIA_ASSETS.avatarStudio}
                    alt={STUDIO_PROFILE.name}
                    fill
                    sizes="48px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </motion.div>
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1B19]">
                    {STUDIO_PROFILE.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.11em] text-[#5C5852]">
                    PALU, INDONESIA · WITA (UTC+8)
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5C5852]">
                <a
                  href={STUDIO_PROFILE.githubProfile}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#1C1B19] transition-colors hover:text-[#9A7B4F]"
                >
                  <span>GITHUB/MY-SYSTEM</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
                <span aria-hidden="true">·</span>
                <span className="text-[#9A7B4F]">
                  AVAILABLE {STUDIO_PROFILE.availability}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column (~45% -> 5 cols): Architectural Drafting Table of Contents */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div data-margin-anchor="hero-toc">
            <div className="relative pb-3">
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                }
                animate={
                  revealed
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.65,
                  delay: prefersReducedMotion ? 0.05 : 0.24,
                  ease: EASE_EDITORIAL,
                }}
                className="flex items-baseline justify-between"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1C1B19]">
                  {locale === 'en' ? 'TABLE OF CONTENTS' : 'DAFTAR ISI'}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A7B4F]">
                  ACTS 01–04
                </span>
              </motion.div>

              <motion.div
                aria-hidden="true"
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={revealed ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.8,
                  delay: prefersReducedMotion ? 0 : 0.28,
                  ease: EASE_RULE,
                }}
                className="absolute bottom-0 left-0 right-0 h-px origin-left bg-[#1C1B19]/25"
              />
            </div>

            <ol className="relative">
              {TOC_ITEMS.map((item, idx) => {
                const isHovered = resolvedHoverIndex === idx;
                const rowDelay = prefersReducedMotion ? 0.05 : 0.36 + idx * 0.11;

                return (
                  <li key={item.number} className="relative">
                    <button
                      type="button"
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onFocus={() => setHoveredIndex(idx)}
                      onClick={() => {
                        soundEngine.playPaperRustle();
                        onJumpToSection(item.targetId);
                      }}
                      className="group flex w-full items-baseline justify-between gap-4 py-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A7B4F]"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <motion.span
                          initial={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: -8 }
                          }
                          animate={
                            revealed
                              ? { opacity: 1, x: isHovered ? 6 : 0 }
                              : prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, x: -8 }
                          }
                          transition={{
                            opacity: {
                              duration: 0.45,
                              delay: rowDelay,
                              ease: EASE_EDITORIAL,
                            },
                            x: {
                              type: 'spring',
                              stiffness: 420,
                              damping: 28,
                            },
                          }}
                          className="font-mono text-[12px] font-medium tabular-nums text-[#9A7B4F] shrink-0"
                        >
                          {item.number}
                        </motion.span>

                        <div className="min-w-0">
                          <span className="block overflow-hidden py-[0.06em] -my-[0.06em]">
                            <motion.span
                              initial={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { y: '105%', opacity: 0 }
                              }
                              animate={
                                revealed
                                  ? { y: '0%', opacity: 1 }
                                  : prefersReducedMotion
                                    ? { opacity: 0 }
                                    : { y: '105%', opacity: 0 }
                              }
                              transition={{
                                duration: prefersReducedMotion ? 0.2 : 0.72,
                                delay: rowDelay,
                                ease: EASE_EDITORIAL,
                              }}
                              className="block font-serif text-[21px] sm:text-[22px] leading-tight text-[#1C1B19] transition-colors group-hover:text-[#9A7B4F]"
                            >
                              {item.title[locale]}
                            </motion.span>
                          </span>

                          <motion.span
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: 6 }
                            }
                            animate={
                              revealed
                                ? { opacity: 1, y: 0 }
                                : prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, y: 6 }
                            }
                            transition={{
                              duration: prefersReducedMotion ? 0.2 : 0.56,
                              delay: rowDelay + 0.08,
                              ease: EASE_EDITORIAL,
                            }}
                            className="mt-0.5 block font-serif italic text-[13px] text-[#5C5852]"
                          >
                            {item.meta[locale]}
                          </motion.span>
                        </div>
                      </div>

                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: revealed ? 1 : 0 }}
                        transition={{
                          duration: 0.45,
                          delay: rowDelay + 0.1,
                        }}
                      >
                        <ArrowUpRight
                          className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                            isHovered
                              ? 'text-[#9A7B4F] translate-x-0.5 -translate-y-0.5'
                              : 'text-[#1C1B19]/35'
                          }`}
                          aria-hidden="true"
                        />
                      </motion.span>
                    </button>

                    {/* Individual Drawn Hairline Rule under Each TOC Row */}
                    <motion.div
                      aria-hidden="true"
                      initial={
                        prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }
                      }
                      animate={revealed ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.2 : 0.68,
                        delay: rowDelay + 0.04,
                        ease: EASE_RULE,
                      }}
                      className="h-px w-full origin-left bg-[#1C1B19]/[0.15]"
                    />
                  </li>
                );
              })}
            </ol>

            {/* Crisp Sharp Mini Preview Card Unfolding After TOC Sequence */}
            <motion.div
              data-testid="toc-preview-card"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: 14,
                      clipPath: 'inset(0% 0% 100% 0%)',
                    }
              }
              animate={
                revealed
                  ? prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        y: 0,
                        clipPath: 'inset(0% 0% 0% 0%)',
                      }
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 14,
                        clipPath: 'inset(0% 0% 100% 0%)',
                      }
              }
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.78,
                delay: prefersReducedMotion ? 0.12 : 0.86,
                ease: EASE_EDITORIAL,
              }}
              className="mt-5 border border-[#1C1B19]/[0.15] bg-[#FAF8F3]/95 p-5 editorial-card-shadow min-h-[128px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activePreview.number}-${locale}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A7B4F]">
                    <span>{activePreview.previewTag[locale]}</span>
                    <span className="tabular-nums">
                      § {activePreview.number}
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-[18px] leading-snug text-[#1C1B19]">
                    {activePreview.previewHeadline[locale]}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5852]">
                    {activePreview.previewDetail[locale]}
                  </p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Responsive (< xl) Curatorial Margin Note Fallback for Act 01 */}
          <div className="mt-6 xl:hidden">
            <MarginNote
              visible={marginNotesOn}
              noteId="note-02"
              locale={locale}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
