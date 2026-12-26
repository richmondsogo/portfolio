---
title: "Call startDragging() in JS instead of CSS drag regions in Tauri v2"
date: "2026-08-14"
project: "Clear Lines"
initialLikes: 16
tags:
  - published
  - desktop
---

Nested `data-tauri-drag-region` attributes swallowed minimize and close clicks on Windows. Calling `getCurrentWindow().startDragging()` on titlebar `mousedown` while skipping buttons fixed both dragging and clicks cleanly.
