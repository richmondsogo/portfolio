---
name: "Clear Lines"
slug: "clear-lines"
order: 7
tagline: "Offline-first Tauri v2 desktop notes app for Windows"
status: "Shipped"
year: "2026"
category: "Desktop App"
repoUrl: "https://github.com/richmondsogo/clear-lines"
featured: false
summary: "A quiet, local-only Windows notes app built on Tauri v2 with React, TypeScript, and a small Rust backend for native window management."
stack:
  - TypeScript
  - React
  - Rust
  - Tauri v2
  - Vite
tags:
  - published
---

## The friction

Most modern notes apps open with Electron startup lag, sync spinners, and sidebar clutter when you only want a fast local scratchpad.

## How it works

- Tauri v2 shell with Rust command handlers for minimize, maximize toggle, close, and window state queries.
- Explicit JavaScript titlebar dragging via getCurrentWindow().startDragging() so custom window buttons stay clickable on Windows.
- 100% local storage with instant client-side search and zero outbound network calls.

## Tradeoffs & decisions

- Built custom titlebar drag logic in JS rather than nested CSS drag regions, which broke button clicks on Windows.
