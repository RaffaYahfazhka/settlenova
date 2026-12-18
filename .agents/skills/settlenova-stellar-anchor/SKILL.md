---
name: settlenova-stellar-anchor
description: Stellar anchor domain rules for Settlenova: SEP-24, SEP-10, SEP-12, Horizon, Soroban RPC, testnet-first integration.
---

# Settlenova Stellar Anchor

- Read SEP standards and chain data. Anchor Platform is deprecated, EOL no earlier than end Q1 2027, never promise it as long-term foundation.
- SEP-24 hosted deposit/withdrawal, SEP-10 wallet authentication, SEP-12 customer data only where relevant and minimized.
- Horizon and Soroban RPC are evidence sources. NaraLabs-style event indexing/webhooks are supporting infrastructure, not a competitor.
- Testnet first. Mainnet only Scope 2, limited, human approval for exceptions, kill switch and limits stated.
- Never handle seed phrases/private keys, never sign for users, simulate and confirm before any signing step if one is ever proposed.
- Name the backend in every verification: simulation, testnet, or mainnet.
