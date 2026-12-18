---
name: settlenova-maintenance
description: Fix bugs and add features in Settlenova through Muse by reading the existing code structure first. Use for every Settlenova code change after scaffold.
---

# Settlenova Maintenance

## Before touching code

1. Read workspace/settlenova/docs/PLAN.md, GUARDRAILS.md, and the relevant settlenova skills.
2. Map the structure first: find the route in src/app, container in src/containers, feature in src/features, component in src/components, API client in src/lib/api, server query/action in src/server, type in src/types, config in src/config, icon in src/components/icons.
3. Reproduce the bug or state the feature slice. Check sibling surfaces sharing the same model or status before reporting done.
4. Change the smallest layer that owns the problem. Do not move logic into app routes or render components to fix a data bug.

## Folder separation

```text
src/
  app/                    routes only, page/layout/loading/error
  containers/             page data + composition
  features/               domain logic per feature
  components/
    ui/                   shadcn primitives
    layout/               shell, sidebar, topbar
    common/               shared display components
    icons/                SVG icon components only
  assets/
    svg/                  raw .svg files, logo marks, illustrations
  lib/
    api/                  API clients, fetch wrappers, DTO mapping
    format.ts
    utils.ts
  server/
    settlements/          queries + actions
    stellar/              SEP-24, Horizon, Soroban RPC clients
  config/                 site, theme, fonts, status, stellar
  types/                  shared contracts
```

API integration lives in lib/api and server, never inside components. Routes compose containers. Components receive props. Containers fetch and pass data.

## SVG icon rule

- All icons are SVG. No icon font, no emoji icons, no raster icon images.
- Icon components live in src/components/icons, raw files in src/assets/svg.
- Icons use currentColor by default so color comes from CSS/config hex tokens. Changing brand color means changing the hex token in config/theme, not editing every icon file.
- Every icon accepts className and size, decorative icons aria-hidden, meaningful icons have a label.
- Logo eagle mark is the only brand SVG exception with its own orange/gold/brown fills.

## Verify and report

Click the real flow, confirm data appears, name backend simulation/testnet/mainnet, screenshot phone and desktop for UI changes, check overflow and console. Report essence only, branch and files changed stated.
