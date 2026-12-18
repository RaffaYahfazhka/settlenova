# Settlenova Guardrails

Status: guard document only, 18 Dec 2026. Nothing here authorizes execution, submission, signing, or sending.

## Product guards

1. Agent never holds, moves, or signs for user funds. No custody, no private keys, no seed phrases in chat, logs, repo, or config.
2. Exceptions are decided by humans. Agent recommends with confidence and evidence, operator approves, rejects, or requests proof again.
3. No auto-close while critical exceptions, unreviewed manual overrides, or unresolved duplicate warnings exist.
4. Every decision writes an audit trail entry: evidence read, records matched, delta, confidence, recommendation, human decision, timestamp, reason.
5. Payment-proof personal data is minimized and masked: names, account numbers, phone numbers. Raw proofs are access-controlled and never pasted into public reports.
6. Duplicate proof, amount mismatch, blurry proof, missing reference, and stuck transactions route to exceptions, never forced into a match.

## Claim guards

1. Never claim first, only, guaranteed acceptance, guaranteed profit, or guaranteed APY.
2. Prior art is named first: KailoPay, lolipay, AnchorCCTP as rails, NaraLabs as supporting infrastructure.
3. Mockup and demo data are labelled simulation until live data is verified.
4. Scope 3 wording is audit readiness plus independent security review, not full external audit.
5. Anchor Platform deprecation is stated plainly. No long-term foundation promise on it.
6. Settlenova name collision is known: settlenova.com is an unrelated product. Do not imply ownership of that domain.

## Money and submission guards

1. Nothing is sent to Kenny Rivaldi, ketua devrel, or SDF without Raffa's explicit go-ahead.
2. Budget story stays one version everywhere: per $5,000 scope, $4,000 developer compensation, $1,000 development costs including $200 AI tooling. Three scopes $15,000.
3. Developer compensation is written as 80h x $25/h per developer, never as pocket money.
4. Dates stay DD-MM-YYYY until Raffa chooses submit and sprint-start dates.

## Engineering guards

1. Plan before scaffold. No Next.js execution until Raffa says go.
2. Server Components default, client islands only for real interaction.
3. Palette, fonts, status, brand text live in config. No scattered hex values in components.
4. shadcn/ui selectively, Lucide icons, inline SVG sparkline first. TanStack Table and Recharts only on proven need.
5. app folder is routing only, containers own data/state, components render.
6. Secrets only in env, never committed. Testnet first, mainnet only in Scope 2 with human approval and limits.
7. Verify end to end before claiming done: real flow clicked, data visible, backend named (simulation, testnet, mainnet), proof shown.
