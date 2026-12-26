---
title: "Windows ping.exe exits 0 even on 'Destination host unreachable'"
date: "2026-11-18"
project: "Camera Monitor"
initialLikes: 41
tags:
  - published
  - windows
---

Dead cameras on the Krones subnet kept showing up green because the local gateway sent an ICMP unreachable reply and Windows exited 0 anyway. Checking exit code, echoed target IP, and `TTL=` together killed the false positives.
