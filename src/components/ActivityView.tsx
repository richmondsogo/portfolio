"use client";

import React, { useState, useSyncExternalStore } from "react";
import { ColophonDivider } from "@/components/ColophonDivider";
import { CHANGELOG_ENTRIES } from "@/data/activity";
import type { SpotifyTrack } from "@/lib/spotify";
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

export function ActivityView({ tracks }: { tracks: SpotifyTrack[] }) {
  const hasListening = tracks.length > 0;
  const urlTab = useSyncExternalStore(
    subscribePopState,
    getUrlTabSnapshot,
    getServerTabSnapshot
  );
  const [selectedTab, setSelectedTab] = useState<ActivityTab | null>(null);
  const tab: ActivityTab = hasListening ? (selectedTab ?? urlTab) : "changelog";

  return (
    <main className="mx-auto flex w-full max-w-[600px] flex-1 flex-col gap-10 px-6 pb-28 pt-12 sm:px-8 sm:pt-16">
      <h1 className="sr-only">Activity</h1>

      <div className="flex flex-col gap-4">
        {hasListening ? (
          <div className="flex items-center gap-6" role="tablist" aria-label="Activity sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "changelog"}
              onClick={() => setSelectedTab("changelog")}
              className={cn(
                "text-[15px] transition-colors",
                tab === "changelog"
                  ? "font-medium text-on-surface"
                  : "text-secondary hover:text-on-surface"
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
                "text-[15px] transition-colors",
                tab === "listening"
                  ? "font-medium text-on-surface"
                  : "text-secondary hover:text-on-surface"
              )}
            >
              Listening
            </button>
          </div>
        ) : (
          <h2 className="text-[15px] font-medium text-on-surface">Changelog</h2>
        )}

        <ColophonDivider />
      </div>

      {tab === "changelog" ? (
        <ol className="flex flex-col gap-8">
          {CHANGELOG_ENTRIES.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-4 text-sm text-secondary">
                <span>{entry.project}</span>
                <time dateTime={entry.isoDate} className="shrink-0 tabular-nums text-muted">
                  {entry.date}
                </time>
              </div>
              <h3 className="text-[16px] font-medium leading-[1.45] text-on-surface">
                {entry.title}
              </h3>
              <p className="text-[15px] leading-[1.58] text-secondary">{entry.detail}</p>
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
                <p className="truncate text-[15.5px] font-medium text-on-surface underline-offset-4 group-hover:underline">
                  {track.song}
                </p>
                <p className="truncate text-sm text-secondary">{track.artist}</p>
              </a>
              <span className="shrink-0 text-sm tabular-nums text-muted">{track.playedAt}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
