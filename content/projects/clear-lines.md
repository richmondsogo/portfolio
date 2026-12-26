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

## The friction

I wanted a fast Windows scratchpad without waiting three seconds for a Chromium shell to boot.

## How it works

- Small Rust backend handles native window controls inside a Tauri v2 shell.
- Instant client-side search over local storage with zero outbound network calls.

## Tradeoffs & decisions

- Triggered native window dragging from JavaScript because CSS drag regions broke titlebar clicks on Windows.
