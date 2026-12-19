import Link from "next/link";
import SanityImage from "../../../components/SanityImage";
import CaseVideo from "../../../components/CaseVideo";
import { posterUrl } from "../../../lib/media";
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
  if (!project) return { title: "Project Not Found — Vishal Kumar" };

  const description = project.tagline || `${project.category} project by Vishal Kumar.`;
  return {
    title: `${project.title} — Vishal Kumar`,
    description,
    openGraph: {
      title: project.title,
      description,
      images: project.src ? [{ url: project.src }] : undefined,
    },
  };
}

function Section({ number, kicker, heading, children }) {
  return (
    <div>
      <h2 className="font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-5">
        {`${String(number).padStart(2, "0")} // ${kicker}`}
      </h2>
      <h3 className="font-display uppercase text-3xl md:text-4xl leading-none mb-5">{heading}</h3>
      <p className="text-ink-soft leading-relaxed whitespace-pre-line max-w-[62ch]">{children}</p>
    </div>
  );
}

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const [project, allProjects] = await Promise.all([getProject(slug), getAllSlugs()]);
  if (!project) notFound();

  const details = [
    { label: "Category", value: project.category === "PHOTOGRAPHY" ? "Photography (extra skill)" : project.category },
    project.client && { label: "Client", value: project.client },
    project.role && { label: "Role", value: project.role },
    project.year && { label: "Year", value: project.year },
  ].filter(Boolean);

  const story = [
    project.objective && { kicker: "The Brief", heading: "What it needed.", text: project.objective },
    project.engineering && { kicker: "The Process", heading: "How it was made.", text: project.engineering },
    project.result && { kicker: "The Result", heading: "What it achieved.", text: project.result },
  ].filter(Boolean);

  const gallery = project.gallery ?? [];
  const stats = project.stats ?? [];

  // Next/previous follow the home page order and wrap around.
  const index = allProjects.findIndex((p) => p.slug === slug);
  const hasNeighbours = index !== -1 && allProjects.length > 1;
  const prev = hasNeighbours ? allProjects[(index - 1 + allProjects.length) % allProjects.length] : null;
  const next = hasNeighbours ? allProjects[(index + 1) % allProjects.length] : null;

  return (
    <article className="bg-paper text-ink min-h-screen pt-24 md:pt-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 animate-fade-in-up">

        <div className="mb-10 md:mb-24">
          <Link href={project.category === "PHOTOGRAPHY" ? "/#extra-skills" : "/#work"} className="font-mono text-xs md:text-sm font-bold tracking-widest uppercase text-ink-soft hover:text-red transition-colors flex items-center gap-2 w-fit py-3 -my-3">
            <span>←</span> Back to Index
          </Link>
        </div>

        <header className="mb-12 md:mb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-8">
            <h1 className="font-display uppercase text-5xl md:text-[6vw] xl:text-[5.5rem] leading-[0.92] mb-6 break-words">
              {project.title}
            </h1>
            {project.tagline && (
              <p className="inline-block font-mono text-base md:text-xl font-bold bg-red text-print px-3 py-1.5 -rotate-1">
                {project.tagline}
              </p>
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="print-shadow inline-flex mt-8 bg-ink text-paper px-6 py-3.5 font-mono text-sm font-bold tracking-widest uppercase transition-transform duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                {project.linkText || "View Project"} ↗
              </a>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:flex-col gap-6 lg:gap-7 bg-print border-2 border-ink p-6 rotate-[0.8deg] shadow-[6px_6px_0_var(--color-ink)]">
            {details.map((d) => (
              <div key={d.label}>
                <p className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-red mb-1">{d.label}</p>
                <p className="font-display uppercase text-lg leading-tight">{d.value}</p>
              </div>
            ))}

            {project.software?.length > 0 && (
              <div>
                <p className="font-mono text-[11px] font-bold tracking-[0.2em] uppercase text-red mb-2">Toolkit</p>
                <div className="flex flex-wrap gap-2">
                  {project.software.map((tool) => (
                    <span key={tool} className="font-mono text-[11px] font-bold tracking-wider uppercase border-2 border-ink px-2.5 py-1">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

      </div>

      {/* Main media */}
      <div className="w-full bg-ink relative mb-16 md:mb-32 animate-fade-in-up flex items-center justify-center py-8 md:py-16 px-4 md:px-12" style={{ animationDelay: "0.2s" }}>
        {project.category === "VIDEO" && project.videoUrl ? (
          <CaseVideo
            src={project.videoUrl}
            poster={posterUrl(project.src, 1200)}
            className="w-full h-auto max-h-[85vh] object-contain bg-ink"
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
            className="w-auto h-auto max-w-full max-h-[85vh] object-contain bg-print p-2 md:p-3"
          />
        ) : null}
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 animate-fade-in-up" style={{ animationDelay: "0.4s" }}>

        {/* Brief / Process / Result */}
        {story.length > 0 && (
          <div className={`grid grid-cols-1 gap-12 md:gap-16 mb-16 md:mb-32 ${story.length === 3 ? "md:grid-cols-3" : story.length === 2 ? "md:grid-cols-2" : ""}`}>
            {story.map((s, i) => (
              <Section key={s.kicker} number={i + 1} kicker={s.kicker} heading={s.heading}>
                {s.text}
              </Section>
            ))}
          </div>
        )}

        {/* Headline numbers */}
        {stats.length > 0 && (
          <dl className={`grid grid-cols-2 ${stats.length >= 3 ? "md:grid-cols-4" : ""} gap-8 border-y-2 border-ink py-12 mb-24 md:mb-32`}>
            {stats.map((s) => (
              <div key={s._key}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-6xl md:text-7xl leading-none text-red">{s.value}</span>
                  <span className="block mt-2 font-mono text-xs font-bold tracking-[0.15em] uppercase text-ink-soft">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Gallery */}
      {gallery.length > 0 && (
        <section aria-label="Project gallery" className="max-w-7xl mx-auto px-4 md:px-12 mb-16 md:mb-32">
          <div className="columns-1 sm:columns-2 gap-6 md:gap-10">
            {gallery.map((img) => (
              <figure key={img._key} className="break-inside-avoid mb-6 md:mb-10 bg-print p-2 md:p-3 shadow-[0_14px_30px_-16px_oklch(0.2_0.012_55/0.5)]">
                <SanityImage
                  src={img.src}
                  alt={img.alt || img.caption || `${project.title} — gallery image`}
                  width={img.width || 1600}
                  height={img.height || 1200}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  placeholder={img.lqip ? "blur" : "empty"}
                  blurDataURL={img.lqip || undefined}
                  className="w-full h-auto bg-paper-deep"
                />
                {img.caption && (
                  <figcaption className="pt-2 px-1 font-mono text-[11px] tracking-wider uppercase text-ink-soft">{img.caption}</figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Call to action */}
        <div className="border-t-2 border-ink pt-16 pb-16 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <h2 className="font-display uppercase text-4xl md:text-6xl leading-none">Have a project <span className="title-box bg-red text-print -rotate-1 inline-block">in mind?</span></h2>
            <p className="text-ink-soft mt-3">Let&apos;s make something together.</p>
          </div>
          <Link
            href="/#contact"
            className="print-shadow bg-ink text-paper px-8 py-4 font-mono text-sm font-bold tracking-widest uppercase transition-transform duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            Start a Project →
          </Link>
        </div>
      </div>

      {/* Previous / next */}
      {hasNeighbours && (
        <nav aria-label="More projects" className="grid grid-cols-2 bg-ink text-paper">
          <Link
            href={`/work/${prev.slug}`}
            className="group px-5 md:px-12 py-8 md:py-14 border-r-2 border-paper/15 hover:bg-red transition-colors"
          >
            <span className="block font-mono text-[11px] md:text-xs font-bold tracking-[0.2em] uppercase text-paper/60 group-hover:text-print mb-3">← Previous</span>
            <span className="block font-display text-lg md:text-4xl uppercase leading-tight break-words">{prev.title}</span>
          </Link>
          <Link
            href={`/work/${next.slug}`}
            className="group px-5 md:px-12 py-8 md:py-14 text-right hover:bg-red transition-colors"
          >
            <span className="block font-mono text-[11px] md:text-xs font-bold tracking-[0.2em] uppercase text-paper/60 group-hover:text-print mb-3">Next →</span>
            <span className="block font-display text-lg md:text-4xl uppercase leading-tight break-words">{next.title}</span>
          </Link>
        </nav>
      )}
    </article>
  );
}
