"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import type { ProjectMediaItem } from "@/lib/types";

/**
 * Restrained project usage frame with concentric corners (14px outer - 6px pad = 8px inner).
 * Autoplays silently while visible, pauses off-screen, and respects prefers-reduced-motion.
 */
export function ProjectMedia({
  media,
  projectName,
}: {
  media: ProjectMediaItem;
  projectName: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !media.video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || userPaused) {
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
      { threshold: 0.35 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [media.video, userPaused]);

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

  return (
    <figure className="flex flex-col gap-2.5">
      <div className="group relative rounded-[14px] border border-border-subtle bg-surface-dim p-1.5">
        <div className="relative overflow-hidden rounded-[8px] bg-surface-container ring-[0.5px] ring-black/8 dark:ring-white/10">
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
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? `Pause ${projectName} preview` : `Play ${projectName} preview`}
                className="pressable absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-on-surface opacity-85 shadow-[0_1px_4px_rgba(0,0,0,0.12)] ring-[0.5px] ring-black/10 backdrop-blur-sm transition-opacity hover:opacity-100 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 dark:bg-surface-container/90 dark:ring-white/12"
              >
                {isPlaying ? (
                  <Pause weight="fill" className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play weight="fill" className="h-3.5 w-3.5 translate-x-[0.5px]" aria-hidden="true" />
                )}
              </button>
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
  );
}
