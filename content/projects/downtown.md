---
name: "Downtown"
slug: "downtown"
order: 8
tagline: "Peer-to-peer university campus marketplace with Django REST, Next.js, and WhatsApp"
status: "Maintenance"
year: "2025"
category: "Full-Stack Web"
liveUrl: "https://downtown-web-five.vercel.app"
featured: false
summary: "Campus marketplace built for university students to list, browse, and buy items directly with WhatsApp as the messaging and transaction layer."
stack:
  - Python
  - Django REST
  - PostgreSQL
  - Next.js
  - TypeScript
  - JWT
tags:
  - published
---

## The friction

Student buying and selling lived inside chaotic WhatsApp group chats with zero search, no sold-state tracking, and buried photos.

## How it works

- Decoupled Django REST Framework API serving a React/Next.js frontend with custom JWT login, registration, and token refresh flows.
- PostgreSQL relational schema modeling users, categories, listings, mobile photo uploads, and sold states.
- Infinite-scroll feed pagination with direct WhatsApp handoff to the seller on every listing.

## Tradeoffs & decisions

- Skipped building an in-app chat system and routed transactions straight to WhatsApp, where students already negotiate.
