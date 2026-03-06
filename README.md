# Aether Goals

**AI-powered task planning that turns goals into actionable plans.**

## Problem

Users have goals and a timeframe but lack a clear, low-friction way to break them into doable steps.

## Solution

You state a goal, timeframe, and skill level in a short chat; the app generates a plan (milestones + subtasks with descriptions). Each goal is a **namespace**—open it to see all subtasks, each with a title, AI-written description, and estimated duration. You can create, edit, and delete subtasks within that goal.

## Core features

- **Dashboard** — Goal cards with progress (X/Y tasks complete, %), target date, and status. Free-tier indicator (e.g. goals used). FAB to create a new goal.
- **Goal = namespace** — Tap a goal to see all subtasks. Each subtask has title, description (AI), estimated duration, and full CRUD (including inline edit).
- **Goal creation (chat)** — Bottom-sheet chat in three steps: goal → timeframe → pre-acquired skills. AI generates a plan; you get a **plan confirmation** screen (milestones, summary, “Why this structure”) with **Create Goal** / **Refine Plan**.
- **Free vs Premium** — Free: limited goals/messages per day. Premium: unlimited goals and **real-time evaluations** plus plan adjustments based on your consistency and difficulty of advancement.

## Design

The UI follows a mobile-first, classic minimalist design system: Zodiak (serif) for headlines, Satoshi (sans-serif) for body, refined palette and subtle shadows. Full tokens, components, and patterns are in **[.superdesign/DESIGN_CONTEXT.md](.superdesign/DESIGN_CONTEXT.md)**.

## Screens

1. **Dashboard (Home)** — Goal cards, progress bars, bottom nav, FAB.
2. **Goal Creation** — Chat modal (3 questions, AI generating).
3. **Plan Confirmation** — Milestones, summary, explainability, CTAs.
4. **Onboarding** — Welcome hero, benefits, Sign in / Get Started.
5. **Settings & Profile** — Profile card, usage, upgrade, account, notifications, integrations, logout.
6. **Notifications** — Check-in, task due, weekly summary; read/unread, quick actions.

## Tech

**Mobile:** React Native (Expo), [NativeWind](https://www.nativewind.dev/) (Tailwind) for UI; design tokens from DESIGN_CONTEXT. **Backend:** Go + [Gin](https://github.com/gin-gonic/gin). **DB:** SQLite; Docker for local dev. **AI:** [Groq](https://groq.com/) API behind an abstract interface so multiple providers can be used.

See [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md) and [docs/SPECS.md](docs/SPECS.md) for architecture, API, and data model.

## Getting started

See [ROADMAP.md](ROADMAP.md) for phased implementation. Phase 0: scaffold backend and mobile app, run the DB via Docker, then follow the roadmap. Details are in [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md).
