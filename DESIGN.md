# Sort Depot Design System: Botanical Ledger & Eco Ops

## Design Read
Operational web application (monitoring dashboard, deposit ledger, multi-item weigh-in form, detail audit, master capacity management, and role-based login/registration) for waste bank coordinators (Pengurus) and household depositors (Warga) in Indonesia, built around a warm Botanical Ledger aesthetic with crisp surfaces and lag-free motion.

## Identity & Character
- **Warm Eco Cream (`#F7F5EE`)** canvas and **Crisp White (`#FFFFFF`)** elevated cards in Light mode, paired with **Deep Pine & Warm Botanical (`#0D1511` / `#16231C` / `#3A7A51` / `#B9E2B0`)** in Dark mode.
- **Zero-Lag Static Ambient Backdrop (`LivingBackdrop`):** Subtle CSS-only radial tint with zero `requestAnimationFrame` canvas loops, zero `pointermove`/`scroll` listeners, zero `blur-3xl` layers, and zero `backdrop-blur` on cards.
- **Deep Forest Green (`#294735`)** anchors the persistent rounded left sidebar, primary CTAs, and the dark `Buku Timbang` folio card.
- **Pastel KPI Surfaces:** Soft Mint (`#E5F2DF`), Soft Warm Amber (`#FDF2DC`), and Soft Rose (`#FCE5E5`) differentiate operational states clearly without visual clutter.
- **Custom Eco Mascots & Accents (`EcoIllustrations.tsx`):** Clean vector illustrations (recycling mark, twin leaves, sunburst rays, winking Earth mascot, happy depot bin mascot, and mini depot card artwork) matching the Figma art direction.

## Typography
- **Display / Headings:** `Bricolage Grotesque` (600, 700, 800) with `text-wrap: balance`.
- **Body / UI:** `IBM Plex Sans` (400, 500, 600, 700).
- **Numeric / Ticket Codes:** `IBM Plex Mono` (500, 600) with `tabular-nums`.

## Motion & Performance
- Calibrated CSS transitions (`transform` and `opacity` only), active press `scale(0.98)`, and `prefers-reduced-motion: reduce` support.
