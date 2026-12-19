import Spiral from "../components/spiral/Spiral";
import { getProjects, isPhotography } from "../lib/projects";

export const revalidate = 60;

export default async function Home() {
  const projects = (await getProjects()).filter((p) => !isPhotography(p) && p.src);
  // Only what the spiral needs goes to the browser.
  const slim = projects.map(({ slug, title, category, src, width, height, previewUrl }) => ({
    slug,
    title,
    category,
    src,
    width: width ?? null,
    height: height ?? null,
    previewUrl: previewUrl ?? null,
  }));

  return (
    <main>
      <h1 className="sr-only">Vishal Kumar, designer and video editor</h1>
      <Spiral projects={slim} />
    </main>
  );
}
