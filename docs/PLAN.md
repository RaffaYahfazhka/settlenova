# Settlenova Docs Plan

Status: executed 18 Dec 2026 on Raffa explicit go ("gas eksekusi skrg bro abistu deploy ke github"). Next.js scaffold built and verified locally with simulation data. GitHub repo RaffaYahfazhka/settlenova does not exist yet and connector create_repository returned 403 Resource not accessible by integration on 18 Dec 2026. Local branch main is committed and ready to push once Raffa creates an empty repository named settlenova and grants the Muse GitHub App access to it. Not sent to Kenny/SDF.

Tagline: Every payment matched. Every settlement clear.
Hero: Autonomous settlement ops for Stellar anchors.
Logo: workspace/user/media_library/image/Settlenova_Logo.jpeg (orange/gold/dark-brown eagle mark, lockup Settlenova / AUTONOMOUS SETTLEMENT OPS). Use cropped mark/lockup, never the whole brand sheet.
Palette: beige #FEF3E2, gold #F4AE52, orange #D4621A, dark brown #2A1A0E. Status: matched green, review amber #F5B544, problem red #E5484D.
Mockup: Space mockup-agent-operator-anchor-indonesia, simulation data, not live. SOW: workspace/your_files/settlenova-instawards-sow-proposal/settlenova-instawards-sow-proposal.pdf, dates still DD-MM-YYYY, not sent to Kenny/SDF.

## 1. Product in one line

Settlenova is an AI agent that automates payment-proof verification, transaction reconciliation, and daily anchor monitoring for Indonesian Stellar anchors. Service-as-software, paid per reconciled transaction, not per-seat SaaS. Agent never holds user funds. Exceptions are approved by humans.

## 2. UI/UX references

1. Smart Payment Processing Dashboard (Dribbble): balance summary, payout schedule, payment history table, Success/Pending status, crypto-to-fiat settlement flow. Map to Recent Settlements, Exceptions, matched/review/problem.
2. Insights Dashboard AI Analytics (Dribbble): AI insight panel, severity cards, warm orange accent, dense with breathing room. Map to agent decision panel and exception severity.
3. Admin Portal Payment Reconciliation UI (Dribbble search): chosen pattern, already applied temporarily to mockup. Summary on top, work queue left/center, case detail right. Summary bar proof-in vs SEP-24/on-chain matched with delta center. Aging exceptions, value at risk, close readiness. Search/filter always visible. Detail side-by-side proof vs SEP-24 + on-chain, agent recommendation, confidence, Approve/Reject/Request proof again, audit trail.
Do not copy any Dribbble work, NaraLabs logo/shapes, or blue identity. References are pattern inspiration only.

## 3. Frontend stack decision

- Next.js App Router + TypeScript. Server Components default, client islands only for filter, decision buttons, case detail interactions.
- Tailwind CSS v4 with palette as CSS variables in one theme file.
- shadcn/ui selectively: button, card, badge, table, tabs, sheet, dialog, skeleton, sonner. Do not install the full kit.
- Fonts: Plus Jakarta Sans for headings/body, IBM Plex Mono or JetBrains Mono for amounts, transaction IDs, hashes. Tabular numbers for money.
- Icons: SVG only, components in src/components/icons, raw files in src/assets/svg, currentColor so hex changes once in config/theme.
- TanStack Table only when sorting/filtering/pagination becomes real. Small charts as inline SVG first, Recharts only when a real chart is needed.
- Logo via next/image, fonts via next/font.

## 4. Folder structure

```text
src/
  app/
    (marketing)/page.tsx
    (dashboard)/
      layout.tsx
      page.tsx
      settlements/page.tsx
      exceptions/page.tsx
      audit/page.tsx
    api/
    globals.css
  components/
    ui/                 shadcn primitives only
    layout/             sidebar, topbar, shell
    common/             status-badge, kpi-card, empty-state
    icons/              SVG icon components only, currentColor
  assets/
    svg/                raw .svg files, logo marks, illustrations
  containers/
    dashboard/          data + page composition
    settlements/
    exceptions/
    case-detail/
  features/
    reconciliation/
    proof-matching/
    audit-trail/
  config/
    site.ts             name, tagline, nav
    theme.ts            Settlenova palette tokens
    fonts.ts            Plus Jakarta Sans + mono
    status.ts           matched, review, problem
  lib/
    api/                API clients, fetch wrappers, DTO mapping
    format.ts           IDR, USDC, dates
    utils.ts
  server/
    settlements/        queries, actions
    stellar/            SEP-24, Horizon, Soroban RPC
  types/
    settlement.ts
```

Rules: app is routing only. Containers own data/state, components render. Brand, palette, fonts, status live in config. No heavy chart/table library before proven need. API integration lives in lib/api and server, never inside components. All icons are SVG in components/icons with raw files in assets/svg, using currentColor so hex changes happen once in config/theme. Maintenance through Muse follows settlenova-maintenance skill: read plan, guardrails, and code structure first, reproduce, change the smallest owning layer, check sibling surfaces, verify end to end.

## 5. Scope plan

Scope 1, 30 days, $5,000, to testnet:
- Week 1: one flow QRIS deposit to USDC via SEP-24 testnet, simulated proofs (normal, amount mismatch, blurry, duplicate, stuck), decision rules, open-source repo, audit trail from day one.
- Week 2: payment-proof reader, matching engine to SEP-24, confidence score, accuracy and false-match measurement.
- Week 3: operator terminal like mockup, queue, filters, case detail, Approve/Reject/Request proof, Horizon/Soroban RPC and event webhook where possible, exportable daily reconciliation report.
- Week 4: community user testing, security/privacy review, end-to-end testnet demo, Indonesian/English docs, public report including failures.
Evidence: public repo, openable testnet demo, accuracy report, sample audit trail, docs.

Scope 2, 30 days, $5,000: limited mainnet with human approval for exceptions, daily monitoring, public report including incidents and negative results.
Scope 3, 30 days, $5,000: multi-anchor/multi-method scale, audit readiness plus independent security review. Never promise full external audit on a $500 security line.

Budget per scope: $4,000 developer compensation (two developers, $2,000 each, written 80h x $25/h), $1,000 development costs including $200 AI tooling (two Claude Max accounts at $100 during sprint). Three scopes total $15,000.

## 6. Ecosystem positioning

KailoPay, lolipay, AnchorCCTP build Indonesian on/off-ramp rails. NaraLabs is supporting infrastructure for Soroban event indexing/decoding/webhooks, not a competitor. Settlenova does reconciliation and exception work above the rails. No first/only claim. Anchor Platform is deprecated, EOL no earlier than end Q1 2027, so read SEP standards and chain data instead of promising a long-term foundation on it. Standards: SEP-24, SEP-10, SEP-12 where relevant, Horizon, Soroban RPC.
Name note: settlenova.com already belongs to an unrelated Telegram-intelligence product, kept by Raffa's decision, .com unavailable.

## 7. Skills in the system

Plan-only skill files under workspace/settlenova/.agents/skills/:
- settlenova-dev: main build/review rules.
- settlenova-design-quality: anti AI-slop, brand, typography, spacing, states.
- settlenova-responsive-a11y: phone/tablet/desktop, touch, keyboard, screen reader, contrast, motion.
- settlenova-copy: Indonesian/English plain copy, banned filler, fixed status words.
- settlenova-stellar-anchor: SEP-24/10/12, Horizon, Soroban RPC, testnet-first, no signing for users.
- settlenova-reconciliation: matching, confidence, exceptions, aging, value at risk, close readiness, audit.
- settlenova-qa-performance: end-to-end verification, screenshots, performance budget, security/privacy checks.
- settlenova-maintenance: bug fixes and features through Muse, read structure first, separated api/routes/components/icons/svg folders, SVG currentColor hex rule.

## 8. Next decisions for Raffa

1. Submit and sprint-start dates for SOW.
2. Next.js scaffold executed 18 Dec 2026.
3. Settlenova submitted, or BinMatrix stays the submitted project.
