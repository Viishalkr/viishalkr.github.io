# Vishal Kumar — Portfolio

Personal portfolio for photography, film and design work. Projects are managed in Sanity and rendered by Next.js.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · GSAP · Sanity

## Running locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` with your Sanity project details:

   ```bash
   NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
   NEXT_PUBLIC_SANITY_DATASET=production
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

The site runs at http://localhost:3000 and Sanity Studio at http://localhost:3000/studio.

## Adding work

Open `/studio`, create a **Project**, fill in the title, click **Generate** for the slug, choose a category, add a cover image (and an MP4 for video projects), then publish. The home page grid and the project's case-study page at `/work/<slug>` pick it up within about 60 seconds.

- **Display Order:** lower numbers show first on the home page. Unnumbered projects follow, newest first.
- **Grid Preview Clip (video projects):** a short 5–10 second, 720p, silent loop under ~3 MB, shown in the grid. The full video plays on the case-study page. Without a preview clip, the grid streams the full video, but only while it is on screen.
- **Featured:** tick it on your best projects. The home page then opens on those, with a "View all" button for the rest.
- **The Result / Result Numbers / Gallery:** extra case-study content shown on the project page when filled in.
- **Testimonials:** create **Testimonial** documents in Studio. The "Kind Words" section appears on the home page once at least one exists.

### Projects stored in code

Newer work (Doerte, Verasana, Lenzzz, Turtle Time Farms, Matrix Trade Institute, SheRocks, GoSwagger, Shopfloor, kashreyy, NuVista AI and the NYC Engraving Reel) is stored in `src/content/localProjects.js`, with its images and videos in `public/work/<slug>/`. These projects appear before the Sanity ones, in the order listed. To move one into Studio, create it there with the same slug, then delete its entry from the file; the Sanity version takes over automatically. `FEATURED_SANITY_SLUGS` in the same file features Sanity projects among them.

**Photography** projects don't appear in the main work grid. They're shown in the **Extra Skills** section further down the home page.

## Site Settings

**Site Settings** (top of Studio) holds site-wide content. Each home page section stays hidden until its fields are filled in:

| Field | Shows |
| --- | --- |
| Hero Tagline | The sentence under your name (a default is used if empty) |
| Showreel + Poster | A video section under the hero |
| Clients & Collaborators | A "Trusted by" logo strip |
| Services | Service cards with starting prices and "Enquire" links |
| How I Work | Numbered process steps |
| Email / WhatsApp / Booking Link | Contact details and buttons |

The contact form needs no backend: it writes the visitor's message and opens WhatsApp or their email app with it filled in.

Set `NEXT_PUBLIC_SITE_URL` if the site moves to a custom domain; it defaults to `https://vishalkr.vercel.app` and is used for share previews and the sitemap.

## Structure

```text
src/
├── app/
│   ├── page.js                 # Home: hero, work grid, about, footer
│   ├── work/[slug]/page.js     # Case-study page per project
│   ├── studio/[[...tool]]/     # Embedded Sanity Studio
│   └── not-found.js            # 404 page
├── components/                 # Navbar, Hero, PortfolioGrid, About, Footer
└── sanity/
    ├── lib/                    # Client, queries, fetch helper
    └── schemaTypes/project.js  # Project content model
public/                         # CV, hero photo and other static files
```

## Scripts

- `npm run dev` starts the dev server
- `npm run build` builds for production
- `npm run start` serves the production build
- `npm run lint` runs ESLint
