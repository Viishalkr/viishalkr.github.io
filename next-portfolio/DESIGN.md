# Design system: the white sheet

Reference: a video chosen by Vishal. The structure and motion follow it; the work, words and facts are his own.

## Tokens (src/app/globals.css)

| Token | Use |
|---|---|
| bg | White page |
| bg-raised | Pale blue panels, quiet buttons |
| fg | Soft ink, text |
| mute | Second half of headings, small text |
| line | Hairlines |
| desk | Grey behind the page while it settles |
| ink | Black buttons, the closing room |

Colour comes from the work, and from the marker pen in the introduction.

## Type

DM Sans (light for the opening, regular elsewhere, tight tracking), DM Mono for small labels. Headings pair ink with mute.

## Home (src/components/home, content in src/content/home.js)

- **Hero + Reels**: the page starts lying back and settles flat. Four columns turn on drums at the sides.
- **Intro**: words marked by hand. **Work**: tiles 3px apart that drop into place; posters in full-width rows, never cropped.
- **Proof, Steps, Ideas, Practice, Faq, Brief**: only true facts.
- **Wall**: the page lifts and shows a dark round room of work.

To add or reorder work, edit TILES and POSTERS in src/content/home.js. A new Studio project that isn't listed appears at the end on its own.

The earlier spiral home page is kept, unused, in src/components/spiral.
