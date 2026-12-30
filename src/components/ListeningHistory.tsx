"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import type { ListeningPageResult, SpotifyTrack } from "@/lib/spotify";

const PAGE_SIZE = 25;

function AlbumArtwork({
  src,
  alt,
  size,
  className,
}: {
  src?: string;
  alt: string;
  size: number;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <div className={`bg-surface-container flex-none ${className}`} aria-hidden="true" />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      className={`flex-none object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}

function mergeUniqueTracks(existing: SpotifyTrack[], incoming: SpotifyTrack[]): SpotifyTrack[] {
  const seen = new Set(existing.map((t) => t.id));
  const next = [...existing];
  for (const track of incoming) {
    if (!seen.has(track.id)) {
      seen.add(track.id);
      next.push(track);
    }
  }
  return next;
}

export function ListeningHistory({
  initialTracks,
  initialNextOffset,
}: {
  initialTracks: SpotifyTrack[];
  initialNextOffset: number | null;
}) {
  const [tracks, setTracks] = useState<SpotifyTrack[]>(initialTracks);
  const [nextOffset, setNextOffset] = useState<number | null>(initialNextOffset);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  // Refresh page 1 on mount (once activated, never while prerendering), on tab focus, and every 30s
  useEffect(() => {
    let active = true;
    const doc = document as Document & { prerendering?: boolean };

    const refreshLatest = () => {
      if (doc.hidden || doc.prerendering) return;
      fetch(`/api/listening?offset=0&limit=${PAGE_SIZE}`, { cache: "no-store" })
        .then((res) => (res.ok ? (res.json() as Promise<ListeningPageResult>) : null))
        .then((data) => {
          if (!active || !data || !Array.isArray(data.tracks) || data.tracks.length === 0) return;
          setTracks((prev) => {
            // If the user has scrolled past page 1, keep archived pages below fresh page 1
            if (prev.length > PAGE_SIZE) {
              const withoutOldNow = prev.filter((t) => !t.isPlaying);
              return mergeUniqueTracks(data.tracks, withoutOldNow);
            }
            return data.tracks;
          });
          setNextOffset((prev) => (prev === null || prev <= PAGE_SIZE ? data.nextOffset : prev));
        })
        .catch(() => {
          // Keep current tracks on transient network failure
        });
    };

    if (doc.prerendering) {
      doc.addEventListener("prerenderingchange", refreshLatest, { once: true });
    } else {
      refreshLatest();
    }
    const intervalId = window.setInterval(refreshLatest, 30_000);
    const onVisibility = () => {
      if (!doc.hidden && !doc.prerendering) refreshLatest();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      doc.removeEventListener("prerenderingchange", refreshLatest);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (nextOffset === null || loadingRef.current) return;
    loadingRef.current = true;
    setLoadingMore(true);
    setLoadError(false);

    try {
      const res = await fetch(`/api/listening?offset=${nextOffset}&limit=${PAGE_SIZE}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setLoadError(true);
        return;
      }
      const data = (await res.json()) as ListeningPageResult;
      if (Array.isArray(data.tracks) && data.tracks.length > 0) {
        setTracks((prev) => mergeUniqueTracks(prev, data.tracks));
      }
      setNextOffset(data.nextOffset ?? null);
    } catch {
      setLoadError(true);
    } finally {
      loadingRef.current = false;
      setLoadingMore(false);
    }
  }, [nextOffset]);

  // Trigger next batch continuously as the visitor scrolls toward the bottom
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || nextOffset === null || loadError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "360px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, nextOffset, loadError]);

  if (tracks.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-6 py-20">
        <h1 className="sr-only">Listening</h1>
        <p className="text-base text-tertiary">Nothing played recently.</p>
      </main>
    );
  }

  return (
    <main className="flex w-full flex-1 flex-col pb-16">
      <h1 className="sr-only">Listening</h1>

      {/* Sticky Desktop Table Header */}
      <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim/95 backdrop-blur-xs md:block dark:bg-[#0a0a0a]/95">
        <div className="flex items-center gap-4 px-4 py-2 text-sm font-medium text-tertiary">
          <div className="min-w-[200px] flex-1 text-left">Song</div>
          <div className="min-w-[150px] flex-1 text-left">Artist</div>
          <div className="min-w-[150px] flex-1 text-left">Album</div>
          <div className="min-w-[132px] text-left">Played</div>
        </div>
      </div>

      {/* Track Rows */}
      <ul className="flex w-full flex-col">
        {tracks.map((track) => (
          <li
            key={track.id}
            className="relative border-b border-border-subtle transition-colors duration-120 hover:bg-surface-dim dark:hover:bg-white/[0.04]"
          >
            <a
              href={track.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 md:h-14 md:gap-4 md:py-1"
            >
              {/* Mobile artwork (48x48) */}
              <AlbumArtwork
                src={track.image}
                alt=""
                size={48}
                className="h-12 w-12 rounded-lg ring-[0.5px] ring-black/10 md:hidden dark:ring-white/10"
              />

              {/* Song column (+ desktop 32x32 artwork, + mobile artist subtitle) */}
              <div className="min-w-0 flex-1 md:flex md:min-w-[200px] md:items-center md:gap-3">
                <AlbumArtwork
                  src={track.imageSmall || track.image}
                  alt=""
                  size={32}
                  className="hidden h-8 w-8 rounded-[5px] ring-[0.5px] ring-black/5 md:block dark:ring-white/5"
                />
                <div className="min-w-0 flex-1">
                  <span className="type-ui block truncate font-medium text-on-surface">
                    {track.song}
                  </span>
                  <span className="type-meta block truncate text-tertiary md:hidden">
                    {track.artist}
                  </span>
                </div>
              </div>

              {/* Desktop columns: Artist, Album, Played */}
              <div className="type-ui hidden min-w-[150px] flex-1 truncate text-tertiary md:block">
                {track.artist}
              </div>
              <div className="type-ui hidden min-w-[150px] flex-1 truncate text-tertiary md:block">
                {track.album}
              </div>
              <div className="hidden min-w-[132px] whitespace-nowrap text-sm tabular-nums text-tertiary md:flex md:items-center md:gap-2">
                {track.isPlaying ? (
                  <>
                    <span
                      className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    <span className="text-on-surface">Now playing</span>
                  </>
                ) : (
                  <time dateTime={track.playedAtIso}>{track.playedAt}</time>
                )}
              </div>
            </a>
          </li>
        ))}
      </ul>

      {/* Infinite Scroll Sentinel */}
      {nextOffset !== null && (
        <div ref={sentinelRef} className="flex h-16 items-center justify-center">
          {loadingMore && (
            <span
              role="status"
              className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-quaternary border-t-on-surface"
              aria-label="Loading more tracks"
            />
          )}
          {loadError && !loadingMore && (
            <button
              type="button"
              onClick={() => void loadMore()}
              className="pressable text-sm font-medium text-tertiary transition-colors hover:text-on-surface"
            >
              Could not load older tracks. Try again
            </button>
          )}
        </div>
      )}
    </main>
  );
}
