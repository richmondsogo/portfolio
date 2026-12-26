---
title: "What Windows ping.exe taught me during SIWES"
slug: "camera-ping-windows-icmp"
date: "2026-11-24"
summary: "Lessons from shipping an offline IP camera uptime monitor for non-engineers on locked-down Windows workstations at Krones LCS West Africa."
tags:
  - systems
  - networking
  - published
---

During my three-month SIWES industrial training at Krones LCS Center West Africa, I split time between Supply Chain (reconciling SAP sales orders against POs and warehouse stocktaking) and the IT department.

On the IT rotation, checking whether facility Hikvision IP cameras were still reachable across the local network meant pinging addresses manually. Nobody had time to babysit terminal windows, and the host PCs were locked-down Windows machines that couldn't rely on cloud SaaS monitors.

So I built [Camera Monitor](/projects/camera-ping): a single-process FastAPI service with an embedded SQLite database and a local React dashboard bound strictly to `127.0.0.1:8742`.

## The exit-code bug that made dead cameras look alive

My first prototype assumed that if Windows `ping.exe` exited with code `0`, the camera answered.

That assumption broke on the first real test.

When a host on the same LAN subnet is completely dead, your local interface or gateway often replies with `Reply from 192.168.1.10: Destination host unreachable.` And Windows `ping.exe` exits with code **0** anyway, because it received a reply packet from *something*.

```text
Reply from 192.168.1.10: Destination host unreachable.
Exit code: 0   <-- FALSE POSITIVE if you only check exit status
```

To mark a camera genuinely Online, the worker pool now checks three conditions together:

1. Process exit code equals `0`.
2. Standard output echoes a reply from the exact target IP address.
3. The reply line contains an explicit `TTL=` value.

Missing any of the three flips the camera into a failure streak and surfaces the offline count right in the browser tab title.

## Why scoping *out* features made it shippable

People naturally asked whether the dashboard should stream live RTSP camera feeds or pull device telemetry using admin passwords.

I said no on purpose. Touching camera credentials turns a lightweight diagnostic tool into a sensitive security boundary. Keeping scope strictly to unauthenticated ICMP reachability meant zero credential storage, zero network exposure beyond loopback, and an approval conversation with IT management that took minutes instead of weeks.

> [!note] Offline packaging matters more than framework elegance
> On a corporate Windows machine without Python or Node installed, "just run pip install" is not a deployment plan. Bundling an embedded 64-bit Python runtime, prebuilt static assets, daily rotating SQLite backups, and a one-click `install.cmd` script was the real difference between a student demo and software an operator could actually run.

Writing the operator docs alongside the tool using the Google Developer Documentation Style Guide forced me to strip out jargon and name every limit plainly. I still apply that habit to every README I write now.
