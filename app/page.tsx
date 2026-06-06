import Link from "next/link";

import { ArrowRight, PenTool } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Hero } from "@/components/hero";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getAllProducts, getServices, getSiteConfig } from "@/lib/content";
import { cn, money, formatDate } from "@/lib/utils";
import { MotionSection, MotionDiv } from "@/components/motion-section";
import { MobileCarousel as DynamicStackedDeck } from "@/components/mobile-carousel";

import { LucideIcon } from "@/components/media";

export default async function HomePage() {
  const [casestudies, products, blogs, writings, services, siteConfig] = await Promise.all([
    getAllMdx("casestudies"),
    getAllProducts(),
    getAllMdx("blogs"),
    getAllMdx("writings"),
    getServices(),
    getSiteConfig(),
  ]);

  const featuredCaseStudies = casestudies.filter((casestudy) => casestudy.frontmatter.featured).slice(0, siteConfig.homeCaseStudyLimit || 2);
  const featuredProducts = products.filter((product) => product.featured).slice(0, 3);
  const latestNotes = [...blogs.slice(0, 2), ...writings.slice(0, 1)];

  return (
    <SiteShell routeKey="home" mainClassName="md:h-auto md:overflow-visible md:snap-none">
      <div className="min-h-0 py-10 md:min-h-0 flex flex-col justify-center md:pt-12 md:pb-20 scroll-mt-24">
        <Hero hero={siteConfig.hero} />
      </div>

      <MotionSection className="site-container px-6 min-h-0 py-16 md:min-h-[100dvh] flex flex-col justify-center md:snap-none md:py-20 scroll-mt-24">
        <div className="grid gap-4 md:grid-cols-3">
          {siteConfig.principles.map((item) => (
            <MotionDiv key={item.title}>
              <Card className="h-full group hover:border-orbit/30 hover:shadow-glow">
                {siteConfig.icons.sections.enabled && siteConfig.icons.sections.homeCards ? (
                  <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl border border-orbit/25 bg-orbit/10 text-orbit transition group-hover:bg-orbit group-hover:text-[#25110d]">
                    <LucideIcon name={item.icon} size={18} />
                  </div>
                ) : null}
                <h3 className="text-xl font-black tracking-tight text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-200/80">{item.text}</p>
              </Card>
            </MotionDiv>
          ))}
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 overflow-hidden lg:overflow-visible min-h-0 py-16 md:min-h-[100dvh] flex flex-col justify-center md:snap-none md:py-20 scroll-mt-24">
        <MotionDiv
          variants={{
            hidden: { opacity: 0, x: -20 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end min-w-0"
        >
          <div className="min-w-0">
            <Eyebrow>Selected work</Eyebrow>
            <h2 className="mt-4 max-w-3xl text-balance text-3xl md:text-[clamp(2.2rem,7vw,3.75rem)] font-black tracking-[-0.05em] text-white leading-tight md:leading-none break-words">
              Delivering high-impact games and scalable architectures.
            </h2>
          </div>
          <Link href="/casestudies" className="inline-flex items-center gap-2 text-sm font-bold text-orbit hover:text-white">
            View all case studies <ArrowRight size={16} />
          </Link>
        </MotionDiv>

        {/* Mobile: Selected Works Stack */}
        <DynamicStackedDeck
          items={featuredCaseStudies}
          type="works"
          height="min(590px, 70vh)"
          maxWidth="400px"
          className="mt-8"
        />

        {/* Tablet/Desktop: Grid Layout */}
        <div className="hidden mt-10 lg:grid gap-6 lg:grid-cols-3">
          {featuredCaseStudies.map((casestudy, index) => {
            const isFeatured = index === 0;
            const glassMask = {
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
            };
            return (
              <MotionDiv
                key={casestudy.slug}
                className={isFeatured ? "lg:col-span-2" : ""}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <Link href={`/casestudies/${casestudy.slug}`} className="block h-full group">
                  {isFeatured ? (
                    <div className="panel h-full overflow-hidden rounded-[1.75rem] border border-white/10 transition duration-300 hover:border-orbit/30 hover:shadow-glow grid gap-0 lg:grid-cols-[1.1fr_1fr] relative">
                      <DemoImage src={casestudy.frontmatter.coverImage} alt={casestudy.frontmatter.title} priority={index === 0} label={casestudy.frontmatter.discipline || "Case study"} className="h-64 lg:h-full lg:border-b-0 lg:border-r min-h-[300px]" />
                      <div className="p-8 sm:p-10 flex flex-col justify-center bg-white/[0.01] backdrop-blur-sm">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-orbit/90">{casestudy.frontmatter.impact || "Production-ready interactive experience"}</p>
                        <h3 className="mt-4 text-3xl font-black tracking-tight text-white transition-colors group-hover:text-orbit leading-tight">{casestudy.frontmatter.title}</h3>
                        <p className="mt-4 text-pretty leading-relaxed text-slate-300">{casestudy.frontmatter.summary}</p>
                        <div className="mt-8 flex flex-wrap gap-2">
                          {(casestudy.frontmatter.techStack || []).slice(0, 4).map((tech) => <Badge key={tech} className="bg-white/5 hover:bg-white/10 border-white/10 text-slate-200 transition-colors">{tech}</Badge>)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative h-full min-h-[480px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-black transition duration-300 hover:border-orbit/30 hover:shadow-glow">
                      {/* Full-bleed cover image */}
                      <div className="absolute inset-0 z-0">
                        <DemoImage src={casestudy.frontmatter.coverImage} alt={casestudy.frontmatter.title} className="h-full w-full !rounded-none" />
                      </div>
                      {/* Frosted glass overlay — bottom 45% text area */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-[45%] backdrop-blur-2xl bg-black/30 z-[2]"
                        style={glassMask}
                      />
                      {/* Extra bottom gradient for text readability */}
                      <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />
                      {/* Discipline label */}
                      <div className="absolute top-4 left-4 z-20">
                        <Badge className="bg-orbit/80 text-[#25110d] border-none text-[9px] font-black px-2.5 py-1 backdrop-blur-md">{casestudy.frontmatter.discipline || "CASE STUDY"}</Badge>
                      </div>
                      {/* Content pinned to bottom */}
                      <div className="relative h-full flex flex-col justify-end p-8 z-10 min-h-[480px]">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-orbit/90 drop-shadow-sm">{casestudy.frontmatter.impact || "Production-ready"}</p>
                        <h3 className="mt-3 text-2xl font-black text-white group-hover:text-orbit transition-colors drop-shadow-lg leading-tight line-clamp-2">{casestudy.frontmatter.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-200/80 drop-shadow-md line-clamp-2">{casestudy.frontmatter.summary}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {(casestudy.frontmatter.techStack || []).slice(0, 3).map((tech) => <Badge key={tech} className="bg-white/[0.12] border-white/[0.15] text-[9px] font-semibold text-white/80 backdrop-blur-md">{tech}</Badge>)}
                        </div>
                      </div>
                    </div>
                  )}
                </Link>
              </MotionDiv>
            );
          })}
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 overflow-hidden lg:overflow-visible min-h-0 py-16 md:min-h-[100dvh] flex flex-col justify-center md:snap-none md:py-20 scroll-mt-24">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center min-w-0">
          <MotionDiv className="min-w-0">
            <Eyebrow className="text-laser">Studio capabilities</Eyebrow>
            <h2 className="mt-4 text-balance text-2xl sm:text-3xl lg:text-5xl font-black tracking-tight text-white leading-[1.15] lg:leading-none break-words">Engineering excellence from concept to production.</h2>
            <p className="mt-4 text-pretty text-sm leading-relaxed text-slate-200/70 md:text-base md:leading-7">
              I provide specialized development services for browser-based gaming, interactive marketing campaigns, and high-performance frontend applications.
            </p>
            <Link href="/studio" className="mt-6 inline-flex items-center gap-2 rounded-full border border-laser/30 px-5 py-2.5 text-sm font-bold text-laser transition hover:bg-laser hover:text-[#25110d]">
              Open studio <ArrowRight size={16} />
            </Link>
          </MotionDiv>

          <div className="lg:hidden mt-4 w-full min-w-0 overflow-hidden">
            <DynamicStackedDeck
              items={services.slice(0, 4)}
              type="services"
              height="min(410px, 55vh)"
              maxWidth="380px"
            />
          </div>

          <div className="hidden lg:grid gap-4 lg:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <MotionDiv
                key={service.slug}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="h-full"
              >
                <Card className="h-full group hover:border-laser/30">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{service.engagement || "Engagement"}</p>
                  <h3 className="mt-3 text-xl font-black text-white">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-200/80">{service.summary}</p>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 overflow-hidden lg:overflow-visible min-h-0 py-16 md:min-h-[100dvh] flex flex-col justify-center md:snap-none md:py-20 scroll-mt-24">
        <MotionDiv
          variants={{
            hidden: { opacity: 0, x: 20 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end min-w-0"
        >
          <div className="min-w-0">
            <Eyebrow className="text-electric">Digital Assets</Eyebrow>
            <h2 className="mt-4 text-3xl md:text-[clamp(2.2rem,7vw,3.75rem)] font-black tracking-[-0.05em] text-white leading-tight md:leading-none break-words">Premium game assets, UI kits, and tools.</h2>
          </div>
          <Link href="/store" className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:text-white">
            Browse store <ArrowRight size={16} />
          </Link>
        </MotionDiv>

        {/* Mobile: Products Stack */}
        <DynamicStackedDeck
          items={featuredProducts}
          type="products"
          height="min(530px, 65vh)"
          maxWidth="370px"
          className="mt-8 lg:hidden"
        />

        <div className="hidden mt-10 lg:grid gap-5 lg:grid-cols-3">
          {featuredProducts.map((product) => {
            const glassMask = {
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
            };
            return (
              <MotionDiv
                key={product.slug}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <Link href={`/store/product/${product.slug}`} className="block h-full group">
                  <div className="relative h-full min-h-[440px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-black transition duration-300 hover:border-electric/30 hover:shadow-glow">
                    {/* Full-bleed cover image */}
                    <div className="absolute inset-0 z-0">
                      <DemoImage src={product.previewImages?.[0]} alt={product.title} className="h-full w-full !rounded-none" />
                    </div>
                    {/* Frosted glass overlay — bottom 45% text area */}
                    <div
                      className="absolute bottom-0 left-0 right-0 h-[45%] backdrop-blur-2xl bg-black/30 z-[2]"
                      style={glassMask}
                    />
                    {/* Extra bottom gradient for text readability */}
                    <div className="absolute bottom-0 left-0 right-0 h-[38%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />
                    {/* Category badge */}
                    <div className="absolute top-4 left-4 z-20">
                      <Badge className="bg-electric/80 text-white border-none text-[9px] font-bold px-2.5 py-1 backdrop-blur-md">{product.category?.[0]}</Badge>
                    </div>
                    {/* Content pinned to bottom */}
                    <div className="relative h-full flex flex-col justify-end p-6 z-10 min-h-[440px]">
                      <div className="flex items-center justify-between gap-3">
                        <Badge className="bg-white/[0.12] border-white/[0.15] text-[9px] font-semibold text-white/80 backdrop-blur-md">{product.version || "v1.0"}</Badge>
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400 drop-shadow-sm">{product.difficulty || "ready"}</p>
                      </div>
                      <h3 className="mt-3 text-xl font-black text-white group-hover:text-electric transition-colors drop-shadow-lg">{product.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-200/80 drop-shadow-md line-clamp-2">{product.shortDesc}</p>
                      <p className="mt-4 text-2xl font-black text-orbit drop-shadow-lg">{money(product.priceCents, product.currency)}</p>
                    </div>
                  </div>
                </Link>
              </MotionDiv>
            );
          })}
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 overflow-hidden lg:overflow-visible min-h-0 py-16 md:min-h-[100dvh] flex flex-col justify-center md:snap-none md:py-20 scroll-mt-24">
        {/* Mobile: Notes Stack */}
        <div className="lg:hidden">
          <Eyebrow className="text-laser">Field notes</Eyebrow>
          <h2 className="mt-4 mb-8 text-2xl sm:text-3xl font-black tracking-[-0.05em] text-white leading-tight break-words">Technical Insights & Engineering Notes.</h2>
          <DynamicStackedDeck
            items={latestNotes}
            type="notes"
            height="min(510px, 60vh)"
            maxWidth="370px"
          />
        </div>

        <MotionDiv
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="hidden lg:block"
        >
          <div className="panel overflow-hidden rounded-[1.75rem] border border-white/10 transition duration-300 hover:border-laser/30 hover:shadow-glow group">
            <div className="grid gap-0 lg:grid-cols-[0.75fr_1.25fr]">
              <div className="border-b border-white/10 p-8 lg:border-b-0 lg:border-r">
                <Eyebrow className="text-laser">Field notes</Eyebrow>
                <h2 className="mt-4 text-[clamp(2rem,6vw,3.2rem)] font-black tracking-[-0.05em] text-white leading-[0.95] md:leading-tight">Technical Insights & Engineering Notes.</h2>
                <p className="mt-4 text-sm leading-6 text-slate-200/80">Deep dives into WebGL optimization, PixiJS performance, React architecture, and the future of browser gaming.</p>
              </div>
              <div className="grid divide-y divide-white/10">
                {latestNotes.map((note) => (
                  <Link key={`${note.frontmatter.slug}-${note.frontmatter.title}`} href={`/${blogs.some((blog) => blog.slug === note.slug) ? "blogs" : "writings"}/${note.slug}`} className="group grid gap-5 p-6 transition hover:bg-white/[0.04] sm:grid-cols-[160px_1fr_auto] sm:items-center">
                    <DemoImage src={note.frontmatter.coverImage} alt={note.frontmatter.title} className="h-28 rounded-3xl border border-white/10" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{formatDate(note.frontmatter.publishedAt || "")}</p>
                      <h3 className="mt-2 text-xl font-black text-white group-hover:text-laser transition-colors">{note.frontmatter.title}</h3>
                      <p className="mt-2 max-w-2xl text-sm text-slate-200/80">{note.frontmatter.excerpt}</p>
                    </div>
                    <PenTool className="hidden text-slate-500 group-hover:text-laser sm:block transition-colors" size={22} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </MotionDiv>
      </MotionSection>
    </SiteShell>
  );
}
