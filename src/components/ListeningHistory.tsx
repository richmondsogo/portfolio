"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import type { SpotifyTrack } from "@/lib/spotify";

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

export function ListeningHistory({ initialTracks }: { initialTracks: SpotifyTrack[] }) {
  const [tracks, setTracks] = useState<SpotifyTrack[]>(initialTracks);

  useEffect(() => {
    let active = true;
    fetch("/api/listening")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { tracks?: SpotifyTrack[] } | null) => {
        if (active && Array.isArray(data?.tracks) && data.tracks.length > 0) {
          setTracks(data.tracks);
        }
      })
      .catch(() => {
        // Keep initial build-time tracks on network failure
      });
    return () => {
      active = false;
    };
  }, []);

  if (tracks.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-6 py-20">
        <h1 className="sr-only">Listening</h1>
        <p className="text-base text-tertiary">No recent listening history available right now.</p>
      </main>
    );
  }

  return (
    <main className="flex w-full flex-1 flex-col pb-16">
      <h1 className="sr-only">Listening</h1>

      {/* Sticky Desktop Table Header */}
      <div className="sticky top-14 z-10 hidden border-b border-border-subtle bg-surface-dim md:block dark:bg-[#0a0a0a]">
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
              aria-label={`${track.song} by ${track.artist}`}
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
                  src={track.image}
                  alt=""
                  size={32}
                  className="hidden h-8 w-8 rounded-md ring-[0.5px] ring-black/5 md:block dark:ring-white/5"
                />
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-on-surface">
                    {track.song}
                  </span>
                  <span className="block truncate text-sm text-tertiary md:hidden">
                    {track.artist}
                  </span>
                </div>
              </div>

              {/* Desktop columns: Artist, Album, Played */}
              <div className="hidden min-w-[150px] flex-1 truncate text-[15px] text-tertiary md:block">
                {track.artist}
              </div>
              <div className="hidden min-w-[150px] flex-1 truncate text-[15px] text-tertiary md:block">
                {track.album}
              </div>
              <div className="hidden min-w-[132px] whitespace-nowrap font-mono text-[13px] tabular-nums text-tertiary md:flex md:items-center md:gap-2">
                {track.isPlaying ? (
                  <>
                    <span
                      className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    <span className="font-sans text-on-surface">Now playing</span>
                  </>
                ) : (
                  <time dateTime={track.playedAtIso}>{track.playedAt}</time>
                )}
              </div>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
