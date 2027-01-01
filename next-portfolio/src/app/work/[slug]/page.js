import Link from "next/link";
import SiteHeader from "../../../components/SiteHeader";
import SanityImage from "../../../components/SanityImage";
import CaseVideo from "../../../components/CaseVideo";
import { posterUrl } from "../../../lib/media";
import { BEHANCE_URL } from "../../../lib/site";
import { notFound } from "next/navigation";
import { getProject, getProjectSlugs } from "../../../lib/projects";

export const revalidate = 60;

const getAllSlugs = getProjectSlugs;

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found | Vishal Kumar" };

  const description = project.tagline || `${project.category} project by Vishal Kumar.`;
  return {
    title: `${project.title.replace(" — ", ", ")} by Vishal Kumar`,
    description,
    openGraph: {
      title: project.title.replace(" — ", ", "),
      description,
      url: "./",
      images: project.src ? [{ url: project.src }] : undefined,
    },
  };
}

function Section({ kicker, children }) {
  return (
    <div className="rise grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 border-t border-fg/10 pt-5">
      <h2 className="md:col-span-3 text-sm text-mute">{kicker}</h2>
      <p className="md:col-span-7 md:col-start-5 text-lg md:text-2xl leading-[1.35] tracking-[-0.015em] whitespace-pre-line max-w-[60ch]">{children}</p>
    </div>
  );
}

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([getProject(slug), getAllSlugs()]);
  if (!project) notFound();

  const details = [
    { label: "Discipline", value: project.category === "PHOTOGRAPHY" ? "Photography" : project.category === "VIDEO" ? "Video & motion" : "Brand & design" },
    project.client && { label: "Client", value: project.client },
    project.role && { label: "Role", value: project.role },
    project.year && { label: "Year", value: project.year },
  ].filter(Boolean);

  const story = [
    project.objective && { kicker: "Brief", text: project.objective },
    project.engineering && { kicker: "Process", text: project.engineering },
    project.result && { kicker: "Result", text: project.result },
    project.ai && { kicker: "Use of AI", text: project.ai },
  ].filter(Boolean);

  const gallery = project.gallery ?? [];
  const stats = project.stats ?? [];
  const process = project.process ?? [];

  // Next/previous follow the home page order and wrap around.
  const index = allProjects.findIndex((p) => p.slug === slug);
  const hasNeighbours = index !== -1 && allProjects.length > 1;
  const prev = hasNeighbours ? allProjects[(index - 1 + allProjects.length) % allProjects.length] : null;
  const next = hasNeighbours ? allProjects[(index + 1) % allProjects.length] : null;

  const [name, sub] = project.title.split(" — ");
  // Two projects for one client need the second half to tell them apart.
  const label = (p) => { const [a, b] = p.title.split(" — "); return b && allProjects.filter((q) => q.title.startsWith(a)).length > 1 ? `${a}, ${b}` : a; };

  return (
    <>
    <SiteHeader />
    <article className="panel-in relative mx-2 mb-2 mt-[4.75rem] min-h-screen overflow-clip rounded-2xl bg-bg-raised pt-6 md:mx-4 md:mb-4 md:mt-[5.75rem] md:pt-8">
      <Link
        href={project.category === "PHOTOGRAPHY" ? "/about#extra-skills" : `/#w-${slug}`}
        aria-label="Close project"
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-fg text-xl leading-none text-bg transition-transform duration-300 hover:scale-110 md:right-6 md:top-6"
      >
        ×
      </Link>
      <div className="px-5 md:px-10">
        <p className="text-sm text-mute">{project.category === "VIDEO" ? "film & motion" : project.category === "PHOTOGRAPHY" ? "photography" : "brand & design"}</p>

        <h1 className="mt-6 md:mt-10 text-[13vw] md:text-[8.5vw] font-light tracking-[-0.055em] leading-[0.86] -ml-[0.04em] break-words">
          {name}
        </h1>

        <div className="mt-10 md:mt-16 grid grid-cols-2 md:grid-cols-12 gap-6 border-t border-fg/10 pt-5 text-sm">
          <div className="col-span-2 md:col-span-4">
            <p className="text-mute mb-1">About</p>
            <p className="text-base md:text-lg leading-snug max-w-[40ch]">{sub ? `${sub}. ` : ""}{project.tagline}{/[.!?”]$/.test(project.tagline ?? "") ? "" : "."}</p>
            {project.link && (
              <a href={project.link} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-full bg-fg text-bg font-medium px-5 py-3 hover:scale-[1.03] transition-colors">
                {project.linkText || "View project"} ↗
              </a>
            )}
          </div>
          {details.map((d) => (
            <div key={d.label} className="md:col-span-2">
              <p className="text-mute mb-1">{d.label}</p>
              <p>{d.value}</p>
            </div>
          ))}
          {project.software?.length > 0 && (
            <div className="md:col-span-2">
              <p className="text-mute mb-1">Tools</p>
              <p>{project.software.join(", ")}</p>
            </div>
          )}
        </div>
      </div>

      {/* Main media */}
      <div className="mt-12 md:mt-20 px-5 md:px-10 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
        <div className={`flex items-center justify-center overflow-hidden rounded-3xl ${project.category === "VIDEO" && project.videoUrl ? "" : "bg-bg"}`}>
          {project.category === "VIDEO" && project.videoUrl ? (
              <CaseVideo
                src={project.videoUrl}
                poster={posterUrl(project.src, 1200)}
                className="block h-auto max-h-[80svh] w-auto max-w-[min(68rem,100%)] bg-black"
              />
          ) : project.src ? (
            <SanityImage
              src={project.src}
              alt={project.title}
              width={project.width || 1600}
              height={project.height || 1200}
              sizes="100vw"
              preload
              placeholder={project.lqip ? "blur" : "empty"}
              blurDataURL={project.lqip || undefined}
              className="w-auto h-auto max-w-full max-h-[90svh] object-contain"
            />
          ) : null}
        </div>
      </div>

      <div className="px-5 md:px-10 mt-20 md:mt-32 space-y-12 md:space-y-16">
        {story.map((s) => (
          <Section key={s.kicker} kicker={s.kicker}>{s.text}</Section>
        ))}

        {stats.length > 0 && (
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-fg/10 pt-8">
            {stats.map((s) => (
              <div key={s._key}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block text-5xl md:text-7xl font-light tracking-[-0.05em] leading-none">{s.value}</span>
                  <span className="block mt-3 text-sm text-mute">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* How the design got there */}
      {process.length > 0 && (
        <section aria-labelledby="process" className="mt-20 px-5 md:mt-32 md:px-10">
          <h2 id="process" className="border-t border-fg/10 pt-5 text-sm text-mute">How it got there</h2>
          <ol className={`mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 ${process.length > 4 ? "md:grid-cols-5" : "md:grid-cols-4"}`}>
            {process.map((img) => (
              <li key={img._key}>
                <SanityImage src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 768px) 24vw, 46vw" className="h-auto w-full rounded-xl bg-bg" />
                <p className="mt-3 text-sm leading-snug text-mute">{img.caption}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <section aria-label="Project gallery" className="px-5 md:px-10 mt-20 md:mt-32">
          <div className="columns-1 md:columns-2 gap-4 md:gap-6">
            {gallery.map((img) => (
              <figure key={img._key} className="rise break-inside-avoid mb-4 md:mb-6">
                <SanityImage
                  src={img.src}
                  alt={img.alt || img.caption || `${project.title}, gallery image`}
                  width={img.width || 1600}
                  height={img.height || 1200}
                  sizes="(min-width: 768px) 50vw, calc(100vw - 56px)"
                  placeholder={img.lqip ? "blur" : "empty"}
                  blurDataURL={img.lqip || undefined}
                  className="w-full h-auto rounded-2xl bg-line"
                />
                {img.caption && <figcaption className="mt-2 text-sm text-mute">{img.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Next project */}
      {hasNeighbours && (
        <nav aria-label="More projects" className="mt-24 md:mt-40 px-5 md:px-10">
          <div className="flex justify-between border-t border-fg/10 pt-5 text-sm">
            <Link href={`/work/${prev.slug}`} className="-my-3 py-3 text-mute hover:text-fg transition-colors">← {label(prev)}</Link>
            <span className="text-mute">Next{label(next).includes(", ") ? `: ${label(next).split(", ")[1]}` : " project"}</span>
          </div>
          <Link href={`/work/${next.slug}`} className="group block py-10 md:py-16">
            <span className="block text-[13vw] md:text-[9vw] font-light tracking-[-0.055em] leading-[0.86] -ml-[0.04em] transition-colors duration-500 group-hover:text-mute">
              {next.title.split(" — ")[0]} →
            </span>
          </Link>
        </nav>
      )}

      <div className="px-5 md:px-10 pb-6">
        <div className="border-t border-fg/10 pt-5 flex flex-col md:flex-row justify-between gap-4 text-sm">
          <p className="text-mute">Have a project in mind?</p>
          <div className="-my-3 flex flex-wrap gap-x-8">
            <a href={BEHANCE_URL} target="_blank" rel="noreferrer" className="py-3 text-mute transition-colors hover:text-fg">More on Behance ↗</a>
            <Link href="/contact" className="py-3 hover:text-mute transition-colors">Start a conversation →</Link>
          </div>
        </div>
      </div>
    </article>
    </>
  );
}
