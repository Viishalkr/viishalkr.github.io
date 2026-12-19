import { sanityFetch } from "../sanity/lib/fetch";
import { PROJECTS_QUERY, PROJECT_QUERY, PROJECT_SLUGS_QUERY } from "../sanity/lib/queries";
import {
  localProjects,
  FEATURED_SANITY_SLUGS,
  HIDDEN_SANITY_SLUGS,
  applyOverride,
} from "../content/localProjects";

// The site lists the projects stored in code (newest work) first, then the
// Sanity projects. A Sanity project with the same slug replaces the local one.

async function safeFetch(query, params, fallback) {
  try {
    return (await sanityFetch(query, params)) ?? fallback;
  } catch (error) {
    console.error("Error fetching from Sanity:", error);
    return fallback;
  }
}

function merge(sanityItems) {
  const sanitySlugs = new Set(sanityItems.map((p) => p.slug));
  const local = localProjects.filter((p) => !sanitySlugs.has(p.slug));
  const sanity = sanityItems
    .filter((p) => !HIDDEN_SANITY_SLUGS.includes(p.slug))
    .map((p) => applyOverride(FEATURED_SANITY_SLUGS.includes(p.slug) ? { ...p, featured: true } : p));
  return [...local, ...sanity];
}

export async function getProjects() {
  return merge(await safeFetch(PROJECTS_QUERY, {}, []));
}

export async function getProjectSlugs() {
  const sanity = await safeFetch(PROJECT_SLUGS_QUERY, {}, []);
  return merge(sanity).map(({ slug, title, _updatedAt }) => ({ slug, title, _updatedAt }));
}

export async function getProject(slug) {
  const fromSanity = await safeFetch(PROJECT_QUERY, { slug }, null);
  return (fromSanity && applyOverride({ ...fromSanity, slug })) ?? localProjects.find((p) => p.slug === slug) ?? null;
}

export const isPhotography = (p) => p.category === "PHOTOGRAPHY";
