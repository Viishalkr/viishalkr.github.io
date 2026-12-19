import { getProjectSlugs } from "../lib/projects";
import { SITE_URL } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap() {
  const projects = await getProjectSlugs();

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.7 },
    ...projects.map(({ slug, _updatedAt }) => ({
      url: `${SITE_URL}/work/${slug}`,
      lastModified: _updatedAt ? new Date(_updatedAt) : undefined,
      changeFrequency: "monthly",
      priority: 0.8,
    })),
  ];
}
