---
name: settlenova-responsive-a11y
description: Responsive device and accessibility rules for Settlenova. Use for layout, tables, queues, case detail, forms, and mobile operator flows.
---

# Settlenova Responsive + Accessibility

- Breakpoints: phone first, then tablet, then desktop. Test 360px, 390px, 768px, 1280px.
- Mobile order: summary, queue, detail. Desktop: summary top, queue left, detail right.
- Tables become cards or horizontal scroll inside the card on phone, page itself never overflows.
- Touch targets at least 44px, decision buttons reachable by thumb, sticky action bar on case detail mobile.
- Keyboard: visible focus ring, logical tab order, Esc closes sheet/dialog, Enter/Space activate.
- Screen reader: labels on icon buttons, status text not color alone, table headers, aria-live for decision result and audit entry.
- Contrast: dark brown text on beige/white, orange only for large text and buttons with white text checked.
- Motion respects prefers-reduced-motion. No layout shift from fonts, logo, KPI, or skeleton.
