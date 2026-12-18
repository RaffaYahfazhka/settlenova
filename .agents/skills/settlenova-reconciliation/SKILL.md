---
name: settlenova-reconciliation
description: Reconciliation domain logic for Settlenova matching, exceptions, confidence, aging, value at risk, close readiness, audit trail.
---

# Settlenova Reconciliation

- Match on amount, currency, reference, time window, method, and on-chain evidence. Confidence score shown with reasons.
- Exceptions: amount mismatch, duplicate proof, blurry proof, missing reference, stuck transaction, timing lag. Never force a match.
- Queue sorted by age and value at risk. Aging buckets under 1h, 1-4h, over 4h. Close readiness blocked by critical exceptions, unreviewed overrides, duplicate warnings.
- Detail is side-by-side proof vs SEP-24/on-chain with delta strip and next action.
- Every resolution writes audit trail: evidence, matched records, delta, confidence, recommendation, human decision, reason, timestamp.
- Accuracy report includes false matches and failures, not only wins.
