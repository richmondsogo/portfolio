---
title: "Explicit startDragging() beats CSS drag regions for custom Tauri v2 titlebars on Windows"
date: "2026-08-14"
project: "Clear Lines"
initialLikes: 16
tags:
  - published
  - desktop
---

Nested `data-tauri-drag-region` attributes swallowed clicks on minimize and close buttons on Windows. Triggering `getCurrentWindow().startDragging()` directly on titlebar `mousedown` while excluding button elements made dragging and clicks work predictably.
