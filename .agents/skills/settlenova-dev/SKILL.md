---
name: settlenova-dev
description: Build and review Settlenova, the AI settlement-ops agent for Indonesian Stellar anchors. Use for Settlenova UI, Next.js frontend structure, reconciliation flows, SOW/proposal wording, and mockup updates. Plan first, execute only on Raffa's go.
---

# Settlenova Dev

Read first: workspace/settlenova/docs/PLAN.md and workspace/settlenova/docs/GUARDRAILS.md.

## Identity

- Name Settlenova, tagline "Every payment matched. Every settlement clear.", hero "Autonomous settlement ops for Stellar anchors."
- Logo workspace/user/media_library/image/Settlenova_Logo.jpeg, cropped eagle mark/lockup only.
- Palette beige #FEF3E2, gold #F4AE52, orange #D4621A, dark brown #2A1A0E. Status matched green, review amber, problem red.
- Fonts Plus Jakarta Sans + IBM Plex Mono/JetBrains Mono for money and IDs.

## Product rules

- Service-as-software per reconciled transaction, not per-seat SaaS.
- Agent never holds user funds, never signs, humans approve exceptions.
- Reconciliation layout: summary bar proof-in vs SEP-24/on-chain with delta, aging exceptions, value at risk, close readiness, work queue with always-visible search/filter, side-by-side case detail, audit trail.
- Prior art named first, no first/only claim, no profit promise, simulation data labelled.

## Frontend rules

- Next.js App Router + TypeScript, Server Components default, client islands for interaction.
- Tailwind CSS v4 tokens in config/theme, shadcn/ui selectively, SVG icons only in components/icons with currentColor.
- Folders: app routing only, components render, containers own data/state, features hold domain logic, config holds brand/theme/fonts/status, server holds queries/actions and Stellar clients, types hold contracts.
- Lightweight first: inline SVG sparkline before Recharts, plain table before TanStack Table.

## Workflow

1. Confirm scope and whether Raffa authorized execution. Plan-only means docs only.
2. Check PLAN.md, GUARDRAILS.md, mockup, and SOW for one consistent story.
3. Build the smallest verified slice, click the real flow, confirm data appears, name the backend.
4. Report essence only: short intro, numbered core points, branch and file changes stated.
