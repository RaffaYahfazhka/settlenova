---
name: settlenova-qa-performance
description: QA, performance, and verification for Settlenova frontend and agent flows before claiming done.
---

# Settlenova QA + Performance

- Verify end to end: click the real flow, data visible, decision changes state, audit entry appears, backend named.
- Test phone and desktop screenshots, overflow zero, console clean, focus visible, reduced motion respected.
- Performance budget: Server Components default, client islands small, logo optimized, fonts via next/font, no heavy chart/table library without proven need.
- Test states: empty queue, loading, error, duplicate proof, amount mismatch, blurry proof, stuck transaction, approve, reject, request proof.
- Security/privacy check: masked personal data, secrets in env only, access control on raw proofs and operator actions.
- Report essence only with proof: what changed, branch, files, verification result, remaining blocker.
