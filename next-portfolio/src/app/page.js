import Spiral from "../components/spiral/Spiral";
import { getProjects, isPhotography } from "../lib/projects";

export const revalidate = 60;

// A project with a `spiral` list (the posters) shows each of those images as
// its own card instead of one cover card. The cards are spread out through
// the spiral, one after every two projects, so they don't sit in a clump.
function spiralCards(projects) {
  const base = [];
  const extra = [];
  for (const p of projects) {
    const card = {
      id: p.slug,
      slug: p.slug,
      title: p.title,
      category: p.category,
      src: p.src,
      width: p.width ?? null,
      height: p.height ?? null,
      previewUrl: p.previewUrl ?? null,
    };
    if (p.spiral?.length) {
      p.spiral.forEach((s, i) => {
        const c = { ...card, id: `${p.slug}#${i}`, title: s.title, src: s.src, width: s.width, height: s.height, previewUrl: null, kind: "poster" };
        (i === 0 ? base : extra).push(c);
      });
    } else {
      base.push(card);
    }
  }
  const out = [];
  base.forEach((c, i) => {
    out.push(c);
    if (i % 2 === 1 && extra.length) out.push(extra.shift());
  });
  return [...out, ...extra];
}

export default async function Home() {
  const projects = (await getProjects()).filter((p) => !isPhotography(p) && p.src);
  // Only what the spiral and the list need goes to the browser.
  const cards = spiralCards(projects);
  const list = projects.map(({ slug, title, src }) => ({ id: slug, slug, title, src }));

  return (
    <main>
      <h1 className="sr-only">Vishal Kumar, designer and video editor</h1>
      <Spiral projects={cards} list={list} />
    </main>
  );
}
