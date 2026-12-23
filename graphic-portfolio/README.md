# Graphic design portfolio

One page: a row of the best work (the words in the headline change it), then four sections. Each opens in its own way as you scroll (posters flip and tint the page, tees get screen printed, brands fill the letters, merch runs on belts), then shows every piece. Separate from `next-portfolio`.

- `npm install`, then `npm run dev` builds it and serves http://localhost:3100 (restart after edits)
- `npm run build` writes the finished site to `dist/`
- Add or change work in `src/work.mjs`; the steps are at the top of that file.
  SECTIONS sets what is in each section, LEAD sets the opening row
- Switch between black and light with `theme` at the top of `src/work.mjs`
- `src/page.html`, `src/site.css`, `src/site.js` are the page itself

Live at https://vishalkr-design.vercel.app (Vercel project `vishalkr-design`). It is not
connected to this repo: run `vercel deploy --prod` in this folder to update it.
