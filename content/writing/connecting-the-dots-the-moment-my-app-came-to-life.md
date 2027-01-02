---
title: "Connecting Django to Next.js for the First Time"
slug: "connecting-the-dots-the-moment-my-app-came-to-life"
date: "2025-09-18"
summary: "Seeing text flow from Django to Next.js for the first time and watching Downtown start to breathe."
tags:
  - django
  - nextjs
  - backend
  - published
---

Seeing text travel from the backend to the frontend for the first time felt like watching Downtown start to breathe.

## Where I was

I’d spent six days moving from setup to real progress on Downtown: learning Django more deeply, trying ideas in small side apps so I wouldn’t mess up the main project, and figuring out how Django and Next.js should talk to each other.

## What tripped me up

Not a complex bug. Something *very* simple: remembering to change directories. Running *npm run dev* or *python manage.py runserver* only works from the right folder, and I kept forgetting. Django also needed its virtual environment activated first.

## What I got working

- I created my first Django admin user and logged in.
- I studied Django through a Udemy course and the official documentation, with Stack Overflow and ChatGPT for specific problems.
- I **connected a Django API to my Next.js frontend**. A message sent from a Django endpoint showed up on the page, and Downtown felt like one app instead of two projects.

## What I learned

**Errors are not disasters.** Most of those red lines in the terminal are small fixes, like a wrong directory or a missing setting. Stay calm, read the error and treat it as feedback.

## Next

A clean project structure for both sides, then authentication with Django REST Framework and JWT, plus the frontend forms to tie it together.

![[connecting-the-dots-django-admin.png|The Django admin panel showing the user I created.]]

![[connecting-the-dots-nextjs-frontend.png|The frontend displaying the “Hello from Django” message fetched through Next.js.]]
