# Design system: Poster wall

Tokens live in `src/app/globals.css` (`@theme`), fonts in `src/app/layout.js`.

## Colour (OKLCH, committed strategy)
| Token | Value | Use |
|---|---|---|
| `paper` | oklch(0.95 0.014 82) | Page background (warm newsprint) |
| `paper-deep` | oklch(0.905 0.02 80) | Alternate sections |
| `print` | oklch(0.985 0.006 85) | Poster frames, photo borders |
| `ink` | oklch(0.2 0.012 55) | Text, boxes, footer |
| `ink-soft` | oklch(0.42 0.014 55) | Secondary text |
| `red` | oklch(0.56 0.2 27) | Title boxes, stamps, ticker, contact section |
| `red-deep` | oklch(0.46 0.17 27) | Hover and pressed red |

No pure black or white. Red carries whole surfaces (ticker band, contact section), not just accents.

## Type
- Display: Anton, uppercase, tight leading. Words sit in ink or red boxes, stacked like a poster title.
- Labels: Courier Prime, uppercase, wide tracking. Slates, captions, buttons.
- Body: Archivo. Max 65ch.
- Devanagari accent: Tiro Devanagari Hindi (stamp only).

## Texture and objects
- `.grain`: fixed film-grain overlay over the whole page.
- `.halftone`: dot pattern for corners of photos and backgrounds.
- `TornEdge`: jagged paper edge between sections, filled with the next section's colour.
- `.tape`: translucent tape strip on poster corners.
- Posters tilt between -2.5 and 2.5 degrees and straighten on hover (transform only).

## Motion
Ease-out expo, no bounce. Ticker scrolls with CSS transform. All motion stops under `prefers-reduced-motion`.
