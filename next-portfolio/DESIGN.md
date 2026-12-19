# Design system: work-first, cinematic

The work carries the colour and the personality. The interface stays quiet, precise and dark so video and design read at full strength.

## Tokens (src/app/globals.css)

| Token | Value | Use |
|---|---|---|
| bg | oklch(0.155 0.004 70) | Page |
| bg-raised | oklch(0.2 0.004 70) | Media placeholders |
| fg | oklch(0.955 0.004 85) | Text |
| mute | oklch(0.66 0.005 80) | Secondary text, labels |
| line | oklch(0.32 0.004 70) | Hairline rules |

No accent colour.

## Type

General Sans (Indian Type Foundry, via Fontshare; free for commercial use), weights 400 and 500 only.

- Display: 500, tracking -0.055em, line-height 0.82 to 0.86, sized in vw (name, contact, case titles).
- Statements: 500, about 4vw, tracking -0.035em.
- UI and labels: 13 to 14px, 400/500, mute colour.
- Body: 16 to 18px, max 68ch.

## Layout

- 12-column grid, 20px / 40px page margins.
- Every section opens with a hairline rule and a small label row (name left, meta right).
- Generous vertical space between sections (96 to 160px).

## Motion

- Lenis smooth scroll, synced to GSAP ScrollTrigger.
- Masked line reveals on display type; scrubbed word highlight on the intro statement.
- Slow parallax inside media frames; 1.035 scale on hover.
- Custom cursor (fine pointers only): dot, grows over links, labelled disc ("View", "Watch") over work.
- Ease: expo out. All motion off under prefers-reduced-motion.

## Components

- Hero reel: crossfades project preview clips, with a "Now playing" link to the current project.
- Featured work: four large pieces in an asymmetric layout.
- Index: every project as a row; floating preview follows the cursor on desktop, thumbnails on phones.
