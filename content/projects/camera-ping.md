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

## Operational context

During my three-month SIWES industrial training at Krones LCS Center West Africa, I split time between Supply Chain (SAP order reconciliation and stocktaking) and IT. On the IT side, checking whether facility Hikvision IP cameras were still reachable across local subnets meant pinging addresses by hand in terminal windows.

The host PCs were locked-down, air-gapped Windows machines with no Python, no Node, and no access to cloud SaaS monitors. I built Camera Monitor as a single-process FastAPI service with embedded SQLite and a React dashboard bound strictly to `127.0.0.1:8742`.

## The Windows ping.exe bug that showed dead cameras as online

My first prototype trusted `ping.exe`'s exit code. That failed on the very first real test.

When a host on the same LAN subnet is completely dead, your local interface or gateway often replies with an unreachable packet, and Windows still exits with status `0` because it received a packet back from *something*:

```text
Reply from 192.168.1.10: Destination host unreachable.
Exit code: 0   <-- FALSE POSITIVE if you only check exit status
```

To mark a camera genuinely Online, the concurrent probe pool now checks three conditions together:

1. Process exit code equals `0`.
2. Standard output echoes a reply from the exact target IP address.
3. The reply line contains an explicit `TTL=` value.

Missing any one of the three increments a failure streak and updates the offline count straight in the browser tab title.

<CameraMonitorDemo />

## Scoping out credentials to ship fast

People asked whether the dashboard should pull RTSP camera feeds or read device telemetry using admin passwords. I turned that down on purpose.

Touching camera credentials turns a simple uptime utility into a sensitive security boundary. Keeping scope strictly to unauthenticated ICMP reachability meant zero credential storage, zero network exposure beyond loopback, and an IT approval conversation that took minutes instead of weeks.

> [!note] Offline packaging is the real product
> On a corporate Windows machine without Python or Node installed, "just run pip install" is not a deployment plan. Bundling an embedded 64-bit Python runtime, prebuilt static assets, 14-day rotating SQLite backups, a one-click `install.cmd`, and plain operator docs written to the Google Developer Documentation Style Guide turned a side script into software staff could actually maintain.

[[camera-ping-windows-icmp|Read the SIWES field notes]]
