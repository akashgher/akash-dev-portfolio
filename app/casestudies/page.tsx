import Link from "next/link";
import { ArrowUpRight, Palette } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getSiteConfig } from "@/lib/content";

export default async function CaseStudiesIndexPage() {
  const [projects, siteConfig] = await Promise.all([getAllMdx("casestudies"), getSiteConfig()]);

  const glassMask = {
    maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
    WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
  };

  // Slot cards into asymmetric layout positions
  const hero   = projects[0];          // row 1 — full-width cinematic
  const wide   = projects[1];          // row 2 left — 2/3 wide
  const tall   = projects[2];          // row 2 right — 1/3 tall
  const cinema = projects[3];          // row 3 — horizontal split (image left)
  const rest   = projects.slice(4);    // row 4 — 3-col grid

  type CaseStudy = (typeof projects)[number];

  /** Small tag-only card for the 3-col grid */
  function MiniCard({ project }: { project: CaseStudy }) {
    return (
      <div className="relative group h-full">
        <Link href={`/casestudies/${project.slug}`} className="absolute inset-0 z-10" aria-label={project.frontmatter.title} />
        <Card className="relative h-full min-h-[440px] overflow-hidden p-0 transition-all duration-500 group-hover:ring-2 group-hover:ring-[color:var(--shell-accent-soft)] group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-[color:var(--shell-accent-bg)] bg-black">
          {/* Full-bleed cover image */}
          <div className="absolute inset-0 z-0">
            <DemoImage
              src={project.frontmatter.coverImage}
              alt={project.frontmatter.title}
              className="h-full w-full !rounded-none"
            />
          </div>

          {/* Frosted glass overlay — bottom 48% text area */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[48%] backdrop-blur-2xl bg-black/30 z-[2]"
            style={glassMask}
          />
          {/* Extra bottom gradient for text readability */}
          <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />

          {/* Top Discipline label */}
          <div className="absolute top-4 left-4 z-20">
            <Badge className="bg-[color:var(--shell-accent)]/80 text-white border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md uppercase tracking-widest">{project.frontmatter.discipline || "CASE STUDY"}</Badge>
          </div>

          {/* Content pinned to bottom */}
          <div className="relative h-full flex flex-col justify-end p-6 z-10 min-h-[440px]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--shell-accent)]/80 drop-shadow-sm">
              {project.frontmatter.discipline || "Case study"}
            </p>
            <h3 className="mt-1.5 text-lg font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)] drop-shadow-lg leading-tight line-clamp-2">
              {project.frontmatter.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-200/80 drop-shadow-md line-clamp-2">
              {project.frontmatter.summary}
            </p>
            <div className="mt-3.5 flex flex-wrap gap-1.5 relative z-20">
              {(project.frontmatter.tags || project.frontmatter.techStack || []).slice(0, 3).map((tag) => (
                <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                  <Badge className="text-[9px] bg-white/[0.12] border-white/[0.15] text-white/80 hover:bg-[color:var(--shell-accent)] hover:text-white transition-all backdrop-blur-md font-semibold">
                    {tag}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <SiteShell routeKey="casestudies">
      <section className="site-container px-6 py-20 md:py-24">

        {/* ── Page Header ── */}
        <div className="max-w-4xl mb-14">
          <Eyebrow className="text-[color:var(--shell-accent)]">Case Studies</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">
            Deep dives into slot games, React apps, and creative engineering.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            Real-world projects with full technical breakdowns — architecture decisions, performance wins, and lessons learned along the way.
          </p>
        </div>

        {/* ── ROW 1 — Hero: Full-Width Cinematic Card ── */}
        {hero && (
          <div className="mb-6 relative group h-full">
            <Link href={`/casestudies/${hero.slug}`} className="absolute inset-0 z-10" aria-label={hero.frontmatter.title} />
            <Card className="h-full overflow-hidden p-0 transition-all duration-500 group-hover:ring-2 group-hover:ring-[color:var(--shell-accent-soft)] group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-[color:var(--shell-accent-bg)]">
              <div className="grid lg:grid-cols-[1.4fr_1fr] h-full">
                <DemoImage
                  src={hero.frontmatter.coverImage}
                  alt={hero.frontmatter.title}
                  label={hero.frontmatter.discipline || "Case study"}
                  className="min-h-[340px] lg:h-[480px] border-b border-white/10 lg:border-b-0 lg:border-r"
                />
                <div className="p-10 sm:p-14 flex flex-col justify-center">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[color:var(--shell-accent)]/90">
                      {hero.frontmatter.discipline || "Featured"}
                    </p>
                    <ArrowUpRight className="shrink-0 text-slate-500 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--shell-accent)]" size={24} />
                  </div>
                  <h2 className="mt-4 text-4xl sm:text-5xl font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)] leading-[1.05]">
                    {hero.frontmatter.title}
                  </h2>
                  <p className="mt-5 text-base leading-7 text-slate-300 max-w-md">
                    {hero.frontmatter.summary}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2 relative z-20">
                    {(hero.frontmatter.tags || hero.frontmatter.techStack || []).slice(0, 4).map((tag) => (
                      <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                        <Badge className="bg-white/5 border-white/10 text-slate-200 hover:bg-[color:var(--shell-accent)] hover:text-white transition-all">
                          {tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                  {hero.frontmatter.metrics?.length ? (
                    <div className="mt-auto pt-10 grid grid-cols-3 gap-3">
                      {hero.frontmatter.metrics.slice(0, 3).map((metric) => (
                        <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                          <p className="text-xl font-black text-white">{metric.value}</p>
                          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ── ROW 2 — Asymmetric: 2/3 Wide + 1/3 Tall ── */}
        {(wide || tall) && (
          <div className="mb-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
            {/* Wide card — full-bleed image with bottom frosted glass */}
            {wide && (
              <div className="relative group h-full">
                <Link href={`/casestudies/${wide.slug}`} className="absolute inset-0 z-10" aria-label={wide.frontmatter.title} />
                <Card className="relative h-full min-h-[480px] overflow-hidden p-0 transition-all duration-500 group-hover:ring-2 group-hover:ring-[color:var(--shell-accent-soft)] group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-[color:var(--shell-accent-bg)] bg-black">
                  {/* Full-bleed cover image */}
                  <div className="absolute inset-0 z-0">
                    <DemoImage
                      src={wide.frontmatter.coverImage}
                      alt={wide.frontmatter.title}
                      className="h-full w-full !rounded-none"
                    />
                  </div>
                  {/* Frosted glass overlay — bottom 48% text area */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-[48%] backdrop-blur-2xl bg-black/30 z-[2]"
                    style={glassMask}
                  />
                  {/* Extra bottom gradient for text readability */}
                  <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />

                  {/* Top Discipline label */}
                  <div className="absolute top-4 left-4 z-20">
                    <Badge className="bg-[color:var(--shell-accent)]/80 text-white border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md uppercase tracking-widest">{wide.frontmatter.discipline || "CASE STUDY"}</Badge>
                  </div>

                  {/* Content pinned to bottom */}
                  <div className="relative h-full flex flex-col justify-end p-8 z-10 min-h-[480px]">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--shell-accent)]/90 drop-shadow-sm">
                        {wide.frontmatter.discipline || "Case study"}
                      </p>
                      <ArrowUpRight className="shrink-0 text-slate-400 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--shell-accent)]" size={20} />
                    </div>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)] drop-shadow-lg leading-tight line-clamp-2">
                      {wide.frontmatter.title}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-slate-200/80 drop-shadow-md line-clamp-2">
                      {wide.frontmatter.summary}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2 relative z-20">
                      {(wide.frontmatter.tags || wide.frontmatter.techStack || []).slice(0, 4).map((tag) => (
                        <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                          <Badge className="bg-white/[0.12] border-white/[0.15] text-white/80 hover:bg-[color:var(--shell-accent)] hover:text-white transition-all backdrop-blur-md font-semibold">
                            {tag}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                    {wide.frontmatter.metrics?.length ? (
                      <div className="mt-5 grid grid-cols-2 gap-3 relative z-20">
                        {wide.frontmatter.metrics.slice(0, 2).map((metric) => (
                          <div key={metric.label} className="rounded-2xl border border-white/[0.15] bg-black/40 backdrop-blur-md p-4">
                            <p className="text-xl font-black text-white">{metric.value}</p>
                            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-300">{metric.label}</p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </Card>
              </div>
            )}

            {/* Tall card — full bleed cover image with bottom frosted glass */}
            {tall && (
              <div className="relative group h-full">
                <Link href={`/casestudies/${tall.slug}`} className="absolute inset-0 z-10" aria-label={tall.frontmatter.title} />
                <Card className="relative h-full min-h-[480px] overflow-hidden p-0 transition-all duration-500 group-hover:ring-2 group-hover:ring-[color:var(--shell-accent-soft)] group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-[color:var(--shell-accent-bg)] bg-black">
                  {/* Full-bleed cover image */}
                  <div className="absolute inset-0 z-0">
                    <DemoImage
                      src={tall.frontmatter.coverImage}
                      alt={tall.frontmatter.title}
                      className="h-full w-full !rounded-none"
                    />
                  </div>
                  {/* Frosted glass overlay — bottom 48% text area */}
                  <div
                    className="absolute bottom-0 left-0 right-0 h-[48%] backdrop-blur-2xl bg-black/30 z-[2]"
                    style={glassMask}
                  />
                  {/* Extra bottom gradient for text readability */}
                  <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />

                  {/* Top Discipline label */}
                  <div className="absolute top-4 left-4 z-20">
                    <Badge className="bg-[color:var(--shell-accent)]/80 text-white border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md uppercase tracking-widest">{tall.frontmatter.discipline || "CASE STUDY"}</Badge>
                  </div>

                  {/* Content pinned to bottom */}
                  <div className="relative h-full flex flex-col justify-end p-7 z-10 min-h-[480px]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--shell-accent)]/80 drop-shadow-sm">
                      {tall.frontmatter.discipline || "Case study"}
                    </p>
                    <h2 className="mt-1.5 text-xl font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)] drop-shadow-lg leading-tight line-clamp-2">
                      {tall.frontmatter.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200/80 drop-shadow-md line-clamp-2">
                      {tall.frontmatter.summary}
                    </p>
                    <div className="mt-4 flex items-end justify-between relative z-20">
                      <div className="flex flex-wrap gap-1.5">
                        {(tall.frontmatter.tags || tall.frontmatter.techStack || []).slice(0, 2).map((tag) => (
                          <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                            <Badge className="text-[9px] bg-white/[0.12] border-white/[0.15] text-white/80 hover:bg-[color:var(--shell-accent)] hover:text-white transition-all backdrop-blur-md font-semibold">
                              {tag}
                            </Badge>
                          </Link>
                        ))}
                      </div>
                      <ArrowUpRight className="text-slate-400 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--shell-accent)] shrink-0" size={18} />
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* ── ROW 3 — Cinematic Horizontal Split (image right this time) ── */}
        {cinema && (
          <div className="mb-6 relative group h-full">
            <Link href={`/casestudies/${cinema.slug}`} className="absolute inset-0 z-10" aria-label={cinema.frontmatter.title} />
            <Card className="h-full overflow-hidden p-0 transition-all duration-500 group-hover:ring-2 group-hover:ring-[color:var(--shell-accent-soft)] group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-[color:var(--shell-accent-bg)]">
              <div className="grid lg:grid-cols-[1fr_1.4fr] h-full">
                <div className="p-10 sm:p-14 flex flex-col justify-center order-2 lg:order-1">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[color:var(--shell-accent)]/90">
                      {cinema.frontmatter.discipline || "Case study"}
                    </p>
                    <ArrowUpRight className="shrink-0 text-slate-500 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[color:var(--shell-accent)]" size={24} />
                  </div>
                  <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight text-white transition-colors group-hover:text-[color:var(--shell-accent)] leading-[1.05]">
                    {cinema.frontmatter.title}
                  </h2>
                  <p className="mt-5 text-base leading-7 text-slate-300">
                    {cinema.frontmatter.summary}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2 relative z-20">
                    {(cinema.frontmatter.tags || cinema.frontmatter.techStack || []).slice(0, 4).map((tag) => (
                      <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                        <Badge className="bg-white/5 border-white/10 text-slate-200 hover:bg-[color:var(--shell-accent)] hover:text-white transition-all">
                          {tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                  {cinema.frontmatter.metrics?.length ? (
                    <div className="mt-8 grid grid-cols-3 gap-3">
                      {cinema.frontmatter.metrics.slice(0, 3).map((metric) => (
                        <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                          <p className="text-xl font-black text-white">{metric.value}</p>
                          <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">{metric.label}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
                <DemoImage
                  src={cinema.frontmatter.coverImage}
                  alt={cinema.frontmatter.title}
                  label={cinema.frontmatter.discipline || "Case study"}
                  className="min-h-[300px] lg:h-[420px] border-b border-white/10 lg:border-b-0 lg:border-l order-1 lg:order-2"
                />
              </div>
            </Card>
          </div>
        )}

        {/* ── ROW 4 — 3-Column Mini Grid ── */}
        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((project) => (
              <MiniCard key={project.slug} project={project} />
            ))}
          </div>
        )}

      </section>
    </SiteShell>
  );
}
