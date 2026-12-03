'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Play, Pause, Film, Image as ImageIcon } from 'lucide-react';
import type { Locale, ProjectMediaSet } from '@/lib/monograph-data';
import { soundEngine } from '@/lib/sound-engine';

interface PlateMediaFrameProps {
  media?: ProjectMediaSet;
  title: string;
  locale: Locale;
  mode: 'card' | 'spread';
  onOpenSpread?: () => void;
}

type SpreadTab = 'video' | 'cover' | 'showcase';

export function PlateMediaFrame({
  media,
  title,
  locale,
  mode,
  onOpenSpread,
}: PlateMediaFrameProps) {
  const hasVideo = Boolean(media?.previewVideo);
  const hasCover = Boolean(media?.coverImage);
  const hasShowcase = Boolean(media?.showcaseImage);

  // Card mode: hover or explicit toggle activates lightweight short clip playback
  const [hovered, setHovered] = useState(false);
  const [pinnedPlay, setPinnedPlay] = useState(false);
  const cardVideoRef = useRef<HTMLVideoElement | null>(null);

  // Video-only cards (e.g. Nusa Meridian) auto-play muted so there is never an empty black frame
  const videoOnly = hasVideo && !hasCover;
  const shouldPlayCardVideo = hasVideo && (videoOnly || hovered || pinnedPlay);

  useEffect(() => {
    if (mode !== 'card' || !hasVideo) return;
    const video = cardVideoRef.current;
    if (!video) return;

    if (shouldPlayCardVideo) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay may be deferred in headless/restricted contexts
        });
      }
    } else {
      video.pause();
    }
  }, [mode, hasVideo, shouldPlayCardVideo]);

  // Spread mode: allow switching between Short Video Reel, Cover Still, and 1080p Showcase
  const defaultTab: SpreadTab = hasVideo
    ? 'video'
    : hasCover
      ? 'cover'
      : 'showcase';
  const [activeTab, setActiveTab] = useState<SpreadTab>(defaultTab);

  if (!hasVideo && !hasCover && !hasShowcase) {
    return null;
  }

  if (mode === 'card') {
    return (
      <div
        onMouseEnter={() => hasVideo && setHovered(true)}
        onMouseLeave={() => hasVideo && setHovered(false)}
        className="group/media relative aspect-video w-full overflow-hidden border border-[#1C1B19]/20 bg-[#141312]"
      >
        {/* Static Cover Image (always rendered underneath when available for zero-flicker handoff) */}
        {hasCover && media?.coverImage && (
          <Image
            src={media.coverImage}
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 480px"
            referrerPolicy="no-referrer"
            className={`object-cover transition-all duration-500 ${
              shouldPlayCardVideo
                ? 'opacity-0 scale-[1.01]'
                : 'opacity-100 group-hover/media:scale-[1.02]'
            }`}
          />
        )}

        {/* Lightweight Short MP4 Clip Preview */}
        {hasVideo && media?.previewVideo && (
          <video
            ref={cardVideoRef}
            src={media.previewVideo}
            poster={media.coverImage}
            muted
            loop
            playsInline
            autoPlay={videoOnly}
            preload={videoOnly ? 'auto' : 'metadata'}
            aria-label={`${title} motion preview`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              shouldPlayCardVideo ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        {/* Subtle clickable backdrop area to open spread without nesting buttons */}
        {onOpenSpread && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playPaperRustle();
              onOpenSpread();
            }}
            aria-label={
              locale === 'en'
                ? `Inspect ${title} 2-page spread`
                : `Buka detail 2 halaman ${title}`
            }
            className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#9A7B4F]"
          />
        )}

        {/* Bottom-left Archival Media Indicator */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5 border border-[#F5F2EA]/25 bg-[#141312]/80 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F5F2EA] backdrop-blur-[2px]">
          {hasVideo ? (
            <>
              <Film className="h-3 w-3 text-[#C6A778]" aria-hidden="true" />
              <span>
                {shouldPlayCardVideo
                  ? locale === 'en'
                    ? 'PLAYING REEL'
                    : 'MEMUTAR KLIP'
                  : locale === 'en'
                    ? 'SHORT REEL · HOVER'
                    : 'KLIP VIDEO · HOVER'}
              </span>
            </>
          ) : (
            <>
              <ImageIcon className="h-3 w-3 text-[#C6A778]" aria-hidden="true" />
              <span>1080P CAPTURE</span>
            </>
          )}
        </div>

        {/* Bottom-right Independent Play / Pause Control for Touch & Keyboard */}
        {hasVideo && !videoOnly && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playMechanicalClick();
              setPinnedPlay((prev) => !prev);
            }}
            aria-label={
              pinnedPlay
                ? locale === 'en'
                  ? `Pause ${title} video preview`
                  : `Jeda pratinjau video ${title}`
                : locale === 'en'
                  ? `Play ${title} video preview`
                  : `Putar pratinjau video ${title}`
            }
            aria-pressed={pinnedPlay}
            className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1 border border-[#F5F2EA]/35 bg-[#141312]/85 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#F5F2EA] transition-colors hover:border-[#C6A778] hover:text-[#C6A778] cursor-pointer"
          >
            {pinnedPlay ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>{locale === 'en' ? 'STILL' : 'JEDA'}</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>{locale === 'en' ? 'PLAY' : 'PUTAR'}</span>
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  // Spread / Inspection Mode: full 16:9 stage with controls + view switcher
  const availableTabs: Array<{ id: SpreadTab; label: string }> = [];
  if (hasVideo) {
    availableTabs.push({
      id: 'video',
      label: locale === 'en' ? 'SHORT VIDEO REEL' : 'KLIP VIDEO',
    });
  }
  if (hasCover) {
    availableTabs.push({
      id: 'cover',
      label: locale === 'en' ? 'COVER STILL' : 'SAMPUL',
    });
  }
  if (hasShowcase) {
    availableTabs.push({
      id: 'showcase',
      label: '1080P SHOWCASE',
    });
  }

  const resolvedTab: SpreadTab =
    availableTabs.some((t) => t.id === activeTab) ? activeTab : availableTabs[0].id;

  return (
    <div className="space-y-2.5">
      <div className="relative aspect-video w-full overflow-hidden border border-[#1C1B19]/25 bg-[#141312]">
        {resolvedTab === 'video' && media?.previewVideo && (
          <video
            key={media.previewVideo}
            src={media.previewVideo}
            poster={media.coverImage}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="auto"
            className="h-full w-full object-cover"
          />
        )}

        {resolvedTab === 'cover' && media?.coverImage && (
          <Image
            src={media.coverImage}
            alt={`${title} cover`}
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            referrerPolicy="no-referrer"
            className="object-cover"
          />
        )}

        {resolvedTab === 'showcase' && media?.showcaseImage && (
          <Image
            src={media.showcaseImage}
            alt={`${title} 1080p showcase`}
            fill
            sizes="(max-width: 1024px) 100vw, 560px"
            referrerPolicy="no-referrer"
            className="object-cover"
          />
        )}
      </div>

      {availableTabs.length > 1 && (
        <div
          role="tablist"
          aria-label={locale === 'en' ? 'Media views' : 'Tampilan media'}
          className="flex flex-wrap items-center gap-4 border-b border-[#1C1B19]/[0.12] pb-2"
        >
          {availableTabs.map((tab) => {
            const isSelected = tab.id === resolvedTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  soundEngine.playMechanicalClick();
                  setActiveTab(tab.id);
                }}
                className={`font-mono text-[10px] uppercase tracking-[0.14em] pb-1 transition-colors cursor-pointer border-b ${
                  isSelected
                    ? 'border-[#9A7B4F] text-[#9A7B4F] font-semibold'
                    : 'border-transparent text-[#5C5852] hover:text-[#1C1B19]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
