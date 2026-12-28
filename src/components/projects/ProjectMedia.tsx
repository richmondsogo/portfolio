"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowsOutSimple, Pause, Play, X } from "@phosphor-icons/react";
import type { ProjectMediaItem } from "@/lib/types";

/**
 * Editorial breakout project frame with concentric corners (16px outer - 8px pad = 8px inner).
 * Breaks wider than the prose column on desktop so UI text inside recordings stays sharp and legible,
 * autoplays silently while visible, pauses off-screen, and supports a full-width lightbox view.
 */
export function ProjectMedia({
  media,
  projectName,
}: {
  media: ProjectMediaItem;
  projectName: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !media.video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || userPaused || expanded) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Browser blocked autoplay; poster remains visible and play button works.
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [media.video, userPaused, expanded]);

  useEffect(() => {
    if (!expanded) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setExpanded(false);
        window.requestAnimationFrame(() => expandBtnRef.current?.focus());
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  }

  function closeExpanded() {
    setExpanded(false);
    window.requestAnimationFrame(() => expandBtnRef.current?.focus());
  }

  return (
    <>
      <figure className="flex flex-col gap-3 md:w-[calc(100%+7rem)] md:-ml-14 lg:w-[calc(100%+14rem)] lg:-ml-28">
        <div className="group relative rounded-[16px] border border-border bg-surface-dim p-2 shadow-[0_8px_30px_rgba(0,0,0,0.06)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.48)]">
          <div className="relative overflow-hidden rounded-[8px] bg-surface-container ring-1 ring-black/10 dark:ring-white/14">
            {media.video ? (
              <>
                <video
                  ref={videoRef}
                  poster={media.poster}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={media.caption || `${projectName} usage preview`}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onClick={togglePlayback}
                  className="block aspect-[16/10] w-full cursor-pointer object-cover object-top"
                >
                  <source src={media.video} type="video/webm" />
                  {media.videoMp4 && <source src={media.videoMp4} type="video/mp4" />}
                </video>

                <div className="absolute right-3 bottom-3 flex items-center gap-1.5 opacity-90 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={togglePlayback}
                    aria-label={
                      isPlaying ? `Pause ${projectName} preview` : `Play ${projectName} preview`
                    }
                    className="pressable inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-on-surface shadow-[0_2px_8px_rgba(0,0,0,0.16)] ring-1 ring-black/10 backdrop-blur-sm hover:bg-surface dark:bg-surface-container/95 dark:ring-white/15"
                  >
                    {isPlaying ? (
                      <Pause weight="fill" className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play
                        weight="fill"
                        className="h-3.5 w-3.5 translate-x-[0.5px]"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  <button
                    ref={expandBtnRef}
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label={`Expand ${projectName} preview`}
                    className="pressable inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-on-surface shadow-[0_2px_8px_rgba(0,0,0,0.16)] ring-1 ring-black/10 backdrop-blur-sm hover:bg-surface dark:bg-surface-container/95 dark:ring-white/15"
                  >
                    <ArrowsOutSimple weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : media.poster ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={media.poster}
                alt={media.caption || `${projectName} interface preview`}
                loading="lazy"
                className="block aspect-[16/10] w-full object-cover object-top"
              />
            ) : null}
          </div>
        </div>

        {media.caption && (
          <figcaption className="text-[13.5px] leading-snug text-quaternary">
            {media.caption}
          </figcaption>
        )}
      </figure>

      {expanded && media.video && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} full preview`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeExpanded();
          }}
          className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[4px] sm:p-8"
        >
          <div className="modal-panel-enter relative w-full max-w-[1280px] overflow-hidden rounded-[14px] border border-white/15 bg-surface shadow-[0_24px_80px_rgba(0,0,0,0.6)]">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeExpanded}
              aria-label="Close full preview"
              className="pressable absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/95 text-on-surface shadow-[0_2px_10px_rgba(0,0,0,0.2)] ring-1 ring-black/10 hover:bg-surface dark:bg-surface-container/95 dark:ring-white/15"
            >
              <X weight="bold" className="h-4 w-4" aria-hidden="true" />
            </button>

            <video
              poster={media.poster}
              autoPlay
              muted
              loop
              controls
              playsInline
              className="block max-h-[84vh] w-full bg-surface object-contain"
            >
              <source src={media.video} type="video/webm" />
              {media.videoMp4 && <source src={media.videoMp4} type="video/mp4" />}
            </video>
          </div>
        </div>
      )}
    </>
  );
}
