# Sort Depot Design System: Botanical Foundry & Weigh-Slip

## Design Read
Reading this as: Operational web application (monitoring dashboard, deposit ledger, multi-item weigh-in form, detail audit, master capacity management) for waste bank coordinators (Pengurus) and household depositors (Warga) in Indonesia, in an **Editorial Luxury / Botanical Foundry Workbench** visual language, dial **ENERGY 3 / RHYTHM 3 / MOTION 2**.

## Identity & Character
Sort Depot tracks real physical materials (plastic bottles, cardboard, cooking oil, metal, glass, e-waste) moving into neighborhood waste banks with hard warehouse capacity limits. The interface combines editorial print craft with machined weigh-station hardware:
- **Warm Stone Paper (`#F5F0E6`)** and **Crisp Parchment (`#FCFBF8`)** surfaces in Light mode, paired with **Deep Foundry Charcoal (`#111210`)** and **Elevated Slate-Moss (`#1A1D19`)** in Dark mode.
- **5-Layer Dynamic Living Backdrop (`LivingBackdrop`):**
  1. **Shifting Botanical Aurora Orbs:** Three route-aware blurred radial pools (Forest Moss, Warm Copper, Mineral Steel) drifting with GPU `translate3d` keyframes and smooth route transitions.
  2. **Pointer-Reactive Botanical Spotlight & Parallax:** Fine-pointer spotlight following the cursor via lerped CSS custom properties (`--bg-mx`, `--bg-my`, `--bg-px`, `--bg-py`, `--bg-scroll`).
  3. **Architectural Drafting Dot Matrix:** Radial-masked micro-dot grid (`.sd-dot-grid`) with subtle inverse parallax.
  4. **Kinetic Topographic Pulse Traces & Foundry Astrolabe:** Surabaya elevation contour arcs overlaid with animated `stroke-dashoffset` pulse traces and opposing rotating calibration rings.
  5. **Interactive 2D Canvas Particle Field:** Deterministic botanical particle field with gentle upward drift, cursor deflection, and hairline filament links, honoring `prefers-reduced-motion: reduce` and `document.hidden`.
- **Core Brand (Forest Moss `#1B5E42` / `#5FD19F` dark)** grounds recycling operations and anchors the editorial summary folio.
- **One Deliberate Accent (Copper Amber `#9A4208` / `#F4B064` dark)** appears strictly for capacity warnings (`>=80%`), pending verification attention, and active triage highlights.
- **Haptic Double-Bezel & Weigh-Slip Motif:** Nested machined card trays (`rounded-[1.35rem]` outer shell + concentric inner surface), perforated weigh-slip notches, tilted rubber status stamps, deterministic SVG barcodes, and vertical warehouse capacity silos.

## Typography (R-06)
- **Display / Headings:** `Bricolage Grotesque` (600, 700, 800) with `text-wrap: balance`.
- **Editorial Accent:** `Instrument Serif` (italic) for high-contrast masthead focal words.
- **Body / UI:** `IBM Plex Sans` (400, 500, 600, 700) for legible Indonesian operational labels, tables, and forms.
- **Numeric / Ticket Codes:** `IBM Plex Mono` (500, 600) with `tabular-nums` for setoran ticket IDs, weights, point totals, and timestamps.

## Iconography (R-04)
- `@phosphor-icons/react` (`regular`/`bold` for controls, `duotone` for structural accents). Decorative icons next to visible labels carry `aria-hidden="true"`.

## Dials & Constraints
- **ENERGY 3 (Bold):** Editorial serif+display masthead, Forest Moss summary folio, Floating Fluid Island navigation bar, and Double-Bezel machined surfaces.
- **RHYTHM 3 (Asymmetric & Varied):** 8/4 editorial hero split on Dashboard, open-canvas masthead, vertical warehouse silos, split form + sticky weigh-slip receipt, and ledger table.
- **MOTION 2 (Purposeful & GPU-Only):** Calibrated Emil Kowalski curves (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`), animating exclusively `transform` and `opacity` (`scaleX`/`scaleY` for gauges, `translateY` for route/drawer reveals, active press `scale(0.97)`). Hover lifts gated behind `@media (hover: hover) and (pointer: fine)`; zero endless loops; honors `prefers-reduced-motion: reduce`.
- **Glassmorphism Cap (R-10):** `backdrop-blur-xl` reserved strictly for the floating navigation island and mobile bottom dock.
