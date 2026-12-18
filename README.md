# Settlenova

Every payment matched. Every settlement clear.

Autonomous settlement ops for Stellar anchors. Settlenova is an AI agent that automates payment-proof verification, transaction reconciliation, and daily anchor monitoring for Indonesian Stellar anchors, so ops teams settle faster with fewer manual errors.

Service-as-software, paid per reconciled transaction, not per-seat SaaS. The agent never holds user funds. Exceptions are approved by humans.

## Status

Scope 1 prototype with labelled simulation data. Not live, no real funds, no signing.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Dashboard routes: `/dashboard`, `/settlements`, `/exceptions`, `/audit`.

## Structure

- `src/app` routes only
- `src/containers` page data and composition
- `src/features` reconciliation, proof-matching, audit-trail domain logic
- `src/components` ui, layout, common, icons (SVG only, currentColor)
- `src/assets/svg` raw SVG files
- `src/config` site, theme, fonts, status
- `src/lib/api` API clients
- `src/server` settlements queries/actions, Stellar clients
- `src/types` shared contracts
- `docs/PLAN.md`, `docs/GUARDRAILS.md`, `.agents/skills/` project rules

## Brand

Palette beige #FEF3E2, gold #F4AE52, orange #D4621A, dark brown #2A1A0E. Plus Jakarta Sans + JetBrains Mono.
