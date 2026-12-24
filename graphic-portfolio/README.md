# Graphic design portfolio

One page. It opens with a 3D film moved by scrolling: a ribbon of designs flies through the headline, stacks into two piles (point at a name to pull its designs out), forms a ring, then a tunnel, and comes out in the blue gallery with every design. Separate from `next-portfolio`.

- `npm install`, then `npm run dev` builds it and serves http://localhost:3100 (restart after edits)
- `npm run build` writes the finished site to `dist/`
- Add or change work in `src/work.mjs`; the steps are at the top of that file.
  SECTIONS sets the gallery, FIRST its first design, RIBBON the 3D film, STORIES the phone
- `src/film.js` is the 3D film (three.js). `T` near the top sets when each part happens, in screens of scroll
- `src/page.html`, `src/site.css`, `src/site.js` are the rest of the page
- `src/me.png` is the profile photo beside the name and in the browser tab

Live at https://vishalkr-design.vercel.app (Vercel project `vishalkr-design`). It is not
connected to this repo: run `vercel deploy --prod` in this folder to update it.
