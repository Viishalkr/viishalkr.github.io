# Design system: the screening room

Reference: a video chosen by Vishal on 26 December 2026. The structure and motion follow it; the work, words and facts are his own.

## Tokens (src/app/globals.css)

| Token | Use |
|---|---|
| bg, bg-raised, line | Page, cards, hairlines |
| fg, mute | Text, small text |
| night | Behind film and the closing room, the same in both modes |

The site opens dark. The toggle switches to light and is remembered. Neutrals are slightly warm: ivory on black, or ink on paper. There is no accent colour; everything that is coloured is the work.

Corners are crisp (2 to 4px). Only buttons and faces are round.

## Type

Geist, light for headings with tight tracking, regular for text.

## Home (src/components/home, content in src/content/home.js)

- **Opening + wall.js**: an endless brick wall of cards drawn with WebGL. Drag it or scroll; colours split while it moves. The headline is one of the cards. Then the lights go down and a slit opens into a wide 2.39:1 screen. No device around it. The credit under the screen follows the cut: CREDITS in home.js must match /reel/loop.mp4 and loop-small.mp4.
- **Fan**: a revolving door of work behind the links to the other three portfolios.
- **Work**: every piece, uncropped. Instagram films (`reel(...)`) play in their card and open on Instagram. Concept projects are always labelled "concept" and open on their own portfolio. Two rows travel sideways as you scroll; a grid on phones.
- **Words, Facts, Brief**: only true facts and real quotes.
- **Wall**: the page lifts and shows a dark round room of work.

To add or reorder work, edit CARDS in src/content/home.js. A new Studio project that isn't listed appears at the end on its own.

Phones scroll the page with an up or down swipe; a sideways swipe moves the wall. With reduced motion everything stands still and nothing is hidden.

The earlier spiral home page is kept, unused, in src/components/spiral.
