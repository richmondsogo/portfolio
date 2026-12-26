"use client";

import React, { useState, useSyncExternalStore } from "react";
import { ColophonDivider } from "@/components/ColophonDivider";
import type { SpotifyTrack } from "@/lib/spotify";
import type { ChangelogEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

type ActivityTab = "changelog" | "listening";

function subscribePopState(cb: () => void) {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
}

function getUrlTabSnapshot(): ActivityTab {
  return new URLSearchParams(window.location.search).get("tab") === "listening"
    ? "listening"
    : "changelog";
}

function getServerTabSnapshot(): ActivityTab {
  return "changelog";
}

export function ActivityView({
  entries,
  tracks,
}: {
  entries: ChangelogEntry[];
  tracks: SpotifyTrack[];
}) {
  const hasListening = tracks.length > 0;
  const urlTab = useSyncExternalStore(
    subscribePopState,
    getUrlTabSnapshot,
    getServerTabSnapshot
  );
  const [selectedTab, setSelectedTab] = useState<ActivityTab | null>(null);
  const tab: ActivityTab = hasListening ? (selectedTab ?? urlTab) : "changelog";

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16 sm:py-24">
      <h1 className="sr-only">Activity</h1>

      <div className="flex flex-col gap-5">
        {hasListening ? (
          <div className="flex items-center gap-6" role="tablist" aria-label="Activity sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "changelog"}
              onClick={() => setSelectedTab("changelog")}
              className={cn(
                "text-xl tracking-[-0.015em] transition-colors",
                tab === "changelog"
                  ? "font-semibold text-on-surface"
                  : "font-medium text-tertiary hover:text-on-surface"
              )}
            >
              Changelog
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "listening"}
              onClick={() => setSelectedTab("listening")}
              className={cn(
                "text-xl tracking-[-0.015em] transition-colors",
                tab === "listening"
                  ? "font-semibold text-on-surface"
                  : "font-medium text-tertiary hover:text-on-surface"
              )}
            >
              Listening
            </button>
          </div>
        ) : (
          <h2 className="text-xl font-semibold tracking-[-0.015em] text-on-surface">Changelog</h2>
        )}

        <ColophonDivider />
      </div>

      {tab === "changelog" ? (
        <ol className="flex flex-col gap-9">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-tertiary">{entry.project}</span>
                <time dateTime={entry.isoDate} className="shrink-0 tabular-nums text-quaternary">
                  {entry.date}
                </time>
              </div>
              <h3 className="text-lg font-medium leading-[1.45] text-on-surface">{entry.title}</h3>
              <p className="text-[15.5px] leading-[1.58] text-secondary">{entry.detail}</p>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="flex flex-col gap-5">
          {tracks.map((track) => (
            <li key={track.id} className="flex items-baseline justify-between gap-4">
              <a
                href={track.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group min-w-0 flex-1"
              >
                <p className="truncate text-lg font-medium text-on-surface underline-offset-2 group-hover:underline">
                  {track.song}
                </p>
                <p className="truncate text-[15px] text-tertiary">{track.artist}</p>
              </a>
              <span className="shrink-0 text-sm tabular-nums text-quaternary">
                {track.playedAt}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
