# Sort Depot Design System: Kertas Kerja Depot

## Design Read
Reading this as: Operational web application (monitoring dashboard, deposit ledger, multi-item weigh-in form, detail audit, master capacity management) for waste bank coordinators (Pengurus) and household depositors (Warga) in Indonesia, in a **Kertas Kerja Depot (Warm Stone Ledger & Weigh-Slip)** visual language, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Identity & Character
Sort Depot tracks real physical materials (plastic bottles, cardboard, cooking oil, metal, glass, e-waste) moving into neighborhood waste banks with hard warehouse capacity limits. Instead of sterile blue-gray SaaS cards, the interface takes visual cues from physical weigh-station ledgers and stamped weigh-slips:
- **Warm Stone Paper (`#F4F1EA`)** and **Crisp Parchment (`#FCFBF8`)** surfaces in Light mode, paired with **Warm Deep Charcoal (`#141513`)** and **Elevated Slate-Moss (`#1D1F1C`)** in Dark mode.
- **Core Brand (Forest Moss `#1B5E42` / `#5FD19F` dark)** grounds recycling operations.
- **One Deliberate Accent (Copper Amber `#B45309` / `#F4B064` dark)** appears strictly for capacity warnings (>=80%), pending verification attention, and active triage highlights.
- **Identity Motif:** Perforated dashed weigh-slip dividers (`border-dashed`), crisp 1px kraft borders (flat cards, no ambient shadows), and tabular `IBM Plex Mono` weigh-ticket codes (`SD-YYYYMMDD-NNN`) and weight figures (`kg`).

## Typography (R-06)
- **Display / Headings:** `Bricolage Grotesque` (600, 700, 800) for grounded civic-industrial warmth without AI default sans clichés.
- **Body / UI:** `IBM Plex Sans` (400, 500, 600, 700) for legible Indonesian operational labels, tables, and forms.
- **Numeric / Ticket Codes:** `IBM Plex Mono` (500, 600) strictly for setoran ticket IDs, weights, point totals, and timestamps.

## Iconography (R-04)
- `@phosphor-icons/react` (`regular` for controls, `duotone` for structural accents). Decorative icons next to visible labels carry `aria-hidden="true"`.

## Verified WCAG AA Tokens (R-25, R-34)
Every foreground/background pair verified with `contrast-check.py` (all normal text >= 6.2:1, control borders >= 3.3:1):
- Light: `#1C1917` on `#FCFBF8` (16.90:1), `#4F4A42` on `#FCFBF8` (8.49:1), `#5E584F` on `#F4F1EA` (6.24:1), `#FFFFFF` on `#1B5E42` (7.70:1), `#853806` on `#FDF1E2` (7.35:1), `#991B1B` on `#FCEBE9` (7.20:1), `#174663` on `#E8F2F8` (8.83:1).
- Dark: `#F4F1EA` on `#1D1F1C` (14.72:1), `#C8C2B6` on `#1D1F1C` (9.37:1), `#A9A295` on `#1D1F1C` (6.55:1), `#5FD19F` on `#1D1F1C` (8.78:1), `#F7BE7C` on `#332211` (9.15:1), `#FCA5A5` on `#381818` (8.43:1), `#93C5FD` on `#152836` (8.39:1).

## Dials & Constraints
- **ENERGY 2 (Balanced):** Distinct warm-stone identity, bold focal numbers on operational triage, restrained chrome.
- **RHYTHM 2 (Consistent with intentional breaks):** Asymmetric 7/5 operational hero and 5/7 analytics split on Dashboard; split form + sticky weigh-slip receipt on Form; ticket header + inline status rail + ledger table on Detail.
- **MOTION 1 (Hover & crisp state transitions only):** Zero floating/bouncing loops; honors `prefers-reduced-motion: reduce`.
- **Elevation (R-12):** Flat cards on canvas; shadows only on floating overlays (modals, drawers, toasts).
- **Glassmorphism & Glow (R-10, R-13):** Zero glow; zero decorative blur stack.
