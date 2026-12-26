---
name: "Camera Monitor"
slug: "camera-ping"
order: 5
tagline: "Offline Windows uptime monitor for facility IP cameras"
status: "Shipped"
year: "2026"
category: "Systems & Network Tooling"
repoUrl: "https://github.com/richmondsogo/camera-ping"
featured: true
summary: "Built during my SIWES rotation at Krones to watch Hikvision camera fleets over local ICMP with zero internet dependency."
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

Checking dozens of facility CCTV cameras across subnets meant pinging IPs by hand on air-gapped Windows machines.

## How it works

- Runs as one local FastAPI process with embedded SQLite and a React dashboard locked to `127.0.0.1`.
- Probes cameras concurrently and checks exit code, target IP, and `TTL=` together to stop Windows false positives.
- Survives reboots, rotates 14-day SQLite backups automatically, and bundles an embedded Python runtime.

## Tradeoffs & decisions

- Refused camera passwords and RTSP streams on purpose. Pure ICMP cut credential risk and got IT sign-off fast.
