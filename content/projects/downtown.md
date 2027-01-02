---
name: "Downtown"
slug: "downtown"
order: 8
tagline: "Campus marketplace wired straight into WhatsApp"
status: "Maintenance"
year: "2025"
category: "Full-Stack Web"
liveUrl: "https://downtown-web-five.vercel.app"
featured: false
summary: "Lets university students list, filter, and buy items without digging through chaotic group chats."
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

At university, almost all student buying and selling happened inside noisy WhatsApp group chats. Search barely helped, photos got buried under jokes within an hour, and nobody remembered to delete sold items.

Downtown gave students a clean place to list goods, filter by category and price, and spot what was still available.

## How it works

- **Backend:** Django REST Framework over PostgreSQL handles listings, filtering, availability updates, and JWT authentication.
- **Frontend:** Next.js and TypeScript render fast browse pages built for mobile data connections.
- **Direct handoff:** Every listing opens straight into a WhatsApp chat with the seller pre-filled with the item details.

## Why I skipped in-app chat

The obvious temptation on a marketplace project is building a real-time chat system with WebSockets, read receipts, unread badges, and moderation tools.

I left it out on purpose. Nigerian students already live in WhatsApp, trust phone-number identities there, and negotiate campus meetup spots inside existing chats. Routing buyers straight to WhatsApp cut an entire subsystem of complexity and matched how real deals already happened.
