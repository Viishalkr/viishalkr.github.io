# Design system: the spiral

Reference: pacomepertant.com (Awwwards Site of the Day, Jun 2026). The work is the interface: the home page is a WebGL helix of project cards, everything else stays quiet, dark and rounded.

## Tokens (src/app/globals.css)

| Token | Value | Use |
|---|---|---|
| bg | oklch(0.155 0.004 70) | Page, with a faint 64px grid that fades at the edges |
| bg-raised | oklch(0.2 0.004 70) | Project panel |
| fg | oklch(0.955 0.004 85) | Text, menu pill, labels |
| mute | oklch(0.66 0.005 80) | Secondary text |
| line | oklch(0.32 0.004 70) | Hairline rules, rings |

No accent colour. White (fg) pills are the only solid UI elements.

## Type

Schibsted Grotesk via next/font, weights 400 and 500. Lowercase UI labels ("works", "menu", "spiral • list"); the name is set in capitals.

## Pieces

- **Home** (src/components/spiral): three.js helix of curved, rounded cards. Scroll, drag, swipe or arrow keys turn it; idle it drifts and settles. Back cards sample a blurrier mip and darken (fake depth of field). The front card plays its preview clip. "spiral • list" switch; list view is huge centred names.
- **SiteHeader**: profile photo (links to about), centre slot, white "menu" pill opening a white rounded panel.
- **Project page**: a rounded panel (2rem radius) on the grid, white round × closes back to the spiral focused on that project (/?p=slug).
- Radii: 2rem panels, 1.5rem media, full pills. Motion: ease-out expo, no bounce.

## Don't

General Sans, Satoshi, Neue Montreal, custom cursors, magnetic buttons, preloader counters, "enter with sound" gates, paper/halftone/torn-edge poster styling.
