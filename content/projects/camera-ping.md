---
name: "Camera Monitor"
slug: "camera-ping"
order: 5
tagline: "Offline Windows IP camera uptime monitor built during SIWES at Krones"
status: "Shipped"
year: "2026"
category: "Systems & Network Tooling"
repoUrl: "https://github.com/richmondsogo/camera-ping"
featured: true
summary: "Self-hosted, offline-capable Windows monitor for Hikvision IP camera fleets. Probes cameras concurrently over ICMP, tracks consecutive failure streaks, and runs locally with zero external network dependency."
stack:
  - Python
  - FastAPI
  - SQLite
  - React
  - TypeScript
  - ICMP
  - Windows
tags:
  - published
---

## The friction

Checking whether dozens of facility CCTV cameras were reachable meant manual checks across subnets on air-gapped Windows hosts.

## How it works

- Single-process FastAPI server hosting an embedded SQLite database and a prebuilt React dashboard bound strictly to 127.0.0.1:8742 with Host and Origin validation.
- Background thread pool executes Windows ping.exe concurrently and requires exit code 0, matching target IP, and a TTL response before marking a camera Online.
- Start/Stop monitoring state survives reboots and power loss; automated daily SQLite online backups rotate on a 14-day schedule.
- Packaged as a self-contained Windows bundle with an embedded 64-bit Python runtime and formal operator docs written to the Google Developer Documentation Style Guide.

## Tradeoffs & decisions

- Explicitly refuses camera credentials and RTSP streaming; keeping scope strictly to ICMP reachability eliminated credential risk and kept deployment trivial.
- Tested specifically for Windows ping.exe edge cases where unreachable hosts still return exit code 0.
