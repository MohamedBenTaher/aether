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

## Tech

- **Mobile:** React Native (Expo), [NativeWind](https://www.nativewind.dev/) (Tailwind) for UI; design tokens from DESIGN_CONTEXT. 
- **Backend:** Go + [Gin](https://github.com/gin-gonic/gin).
- **DB:** SQLite; Docker for local dev. 
- **AI:** [Groq](https://groq.com/) API behind an abstract interface so multiple providers can be used.

