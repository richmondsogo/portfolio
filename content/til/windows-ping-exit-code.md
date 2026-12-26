---
title: "Windows ping.exe returns exit code 0 even when a gateway replies 'Destination host unreachable'"
date: "2026-11-18"
project: "Camera Monitor"
initialLikes: 41
tags:
  - published
  - windows
---

When building Camera Monitor during SIWES, offline cameras on a local subnet initially showed up as green because the router answered with an ICMP unreachable packet and Windows exited 0. Checking exit code, echoed target IP, and a `TTL=` token together eliminated the false positives.
