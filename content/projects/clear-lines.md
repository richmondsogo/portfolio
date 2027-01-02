---
name: "Clear Lines"
slug: "clear-lines"
order: 7
tagline: "Local-only Windows scratchpad built with Tauri v2 and Rust"
status: "Shipped"
year: "2026"
category: "Desktop App"
repoUrl: "https://github.com/richmondsogo/clear-lines"
featured: false
summary: "Opens instantly, stores everything locally, and skips Electron memory bloat and sync spinners."
stack:
  - TypeScript
  - React
  - Rust
  - Tauri v2
  - Vite
tags:
  - published
---

## Why I built it

Waiting three seconds for a Chromium shell to boot just to paste three lines of text ruins a scratchpad. I wanted a quiet Windows notes app that opens immediately, searches locally without lag, and never sends notes or preferences to an external server.

Clear Lines pairs a React + TypeScript UI with a small Rust backend in Tauri v2, keeping both disk footprint and memory far below an Electron bundle.

## Rust window bridge and fallback

The custom titlebar manages window state through four Rust commands registered in `src-tauri/src/lib.rs` (`minimize_window`, `toggle_maximize`, `close_window`, and `is_maximized`). The React `WindowControls` component calls those commands over `@tauri-apps/api/core` first and falls back to `@tauri-apps/api/window` if an invoke call fails.

## The Windows titlebar drag trap

My first pass used Tauri's declarative `data-tauri-drag-region` attribute on the header. On Windows, nested drag regions swallowed minimize, maximize, and close clicks reliably enough to make the app frustrating to use.

Switching to explicit JavaScript dragging fixed both window movement and button clicks:

```ts
function handleTitlebarMouseDown(event: React.MouseEvent<HTMLElement>) {
  if (event.button !== 0) return;
  if ((event.target as HTMLElement).closest("button")) return;
  void getCurrentWindow().startDragging();
}
```

## Scope kept small on purpose

There are no accounts, no cloud sync spinners, and zero outbound network calls. Vite handles fast UI iteration in the browser; `npx tauri build` compiles the native Windows binary when shipping.
