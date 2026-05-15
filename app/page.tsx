import Link from "next/link"; 

import { ArrowRight, PenTool } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Hero } from "@/components/hero";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getAllProducts, getServices, getSiteConfig } from "@/lib/content";
import { money, formatDate } from "@/lib/utils";
import { StackedDeck } from "@/components/stacked-deck";
import { MotionSection, MotionDiv } from "@/components/motion-section";
import dynamic from "next/dynamic";

// Dynamically import heavy components that are not immediately visible above the fold
const DynamicStackedDeck = dynamic(() => import("@/components/stacked-deck").then(mod => mod.StackedDeck), {
  ssr: true
});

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
      <div className="min-h-[100dvh] flex flex-col justify-center md:min-h-0 md:pt-12 md:pb-20 scroll-mt-24">
        <Hero hero={siteConfig.hero} />
      </div>

      <MotionSection className="site-container px-6 min-h-[100dvh] flex flex-col justify-center py-12 md:min-h-0 md:snap-none md:py-20 scroll-mt-24">
        <div className="grid gap-4 md:grid-cols-3">
          {siteConfig.principles.map((item) => (
            <MotionDiv key={item.title}>
              <Card className="group h-full transition-colors hover:border-orbit/30">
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

      <MotionSection className="site-container px-6 overflow-hidden md:overflow-visible min-h-[100dvh] flex flex-col justify-center py-12 md:min-h-0 md:snap-none md:py-20 scroll-mt-24">
        <MotionDiv 
          variants={{
            hidden: { opacity: 0, x: -20 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <Eyebrow>Selected work</Eyebrow>
            <h2 className="mt-4 max-w-3xl text-balance text-[clamp(2.2rem,7vw,3.75rem)] font-black tracking-[-0.05em] text-white leading-[0.95] md:leading-none">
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
          height="min(560px, 65vh)"
          maxWidth="400px"
          className="mt-8"
        />

        {/* Tablet/Desktop: Grid Layout */}
        <div className="hidden mt-10 md:grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredCaseStudies.map((casestudy, index) => {
            const isFeatured = index === 0;
            return (
              <MotionDiv 
                key={casestudy.slug} 
                className={isFeatured ? "lg:col-span-2" : ""}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <Link href={`/casestudies/${casestudy.slug}`} className="block h-full">
                  <Card className="group relative h-full overflow-hidden p-0 shadow-lg transition-all hover:shadow-orbit/10">
                    <div className={isFeatured ? "grid gap-0 lg:grid-cols-[1.1fr_1fr] h-full" : "flex flex-col h-full"}>
                      <DemoImage src={casestudy.frontmatter.coverImage} alt={casestudy.frontmatter.title} priority={index === 0} label={casestudy.frontmatter.discipline || "Case study"} className={`border-b border-white/10 ${isFeatured ? 'h-64 lg:h-full lg:border-b-0 lg:border-r min-h-[300px]' : 'aspect-[16/9] shrink-0'}`} />
                      <div className={`p-8 sm:p-10 flex flex-col justify-center ${!isFeatured ? "flex-grow" : ""}`}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-orbit/90">{casestudy.frontmatter.impact || "Production-ready interactive experience"}</p>
                        <h3 className="mt-4 text-3xl font-black tracking-tight text-white transition-colors group-hover:text-orbit">{casestudy.frontmatter.title}</h3>
                        <p className="mt-4 text-pretty leading-relaxed text-slate-300">{casestudy.frontmatter.summary}</p>
                        <div className="mt-8 flex flex-wrap gap-2">
                          {(casestudy.frontmatter.techStack || []).slice(0, 4).map((tech) => <Badge key={tech} className="bg-white/5 hover:bg-white/10 border-white/10 text-slate-200 transition-colors">{tech}</Badge>)}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              </MotionDiv>
            );
          })}
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 min-h-[100dvh] flex flex-col justify-center py-12 md:min-h-0 md:snap-none md:py-20 scroll-mt-24">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <MotionDiv>
            <Eyebrow className="text-laser">Studio capabilities</Eyebrow>
            <h2 className="mt-4 text-balance text-[clamp(1.8rem,6vw,2.5rem)] font-black tracking-[-0.05em] text-white leading-[0.95] md:leading-tight">Engineering excellence from concept to production.</h2>
            <p className="mt-4 text-pretty text-sm leading-relaxed text-slate-200/70 md:text-base md:leading-7">
              I provide specialized development services for browser-based gaming, interactive marketing campaigns, and high-performance frontend applications.
            </p>
            <Link href="/studio" className="mt-6 inline-flex items-center gap-2 rounded-full border border-laser/30 px-5 py-2.5 text-sm font-bold text-laser transition hover:bg-laser hover:text-[#25110d]">
              Open studio <ArrowRight size={16} />
            </Link>
          </MotionDiv>

          <div className="md:hidden mt-4">
            <StackedDeck 
              items={services.slice(0, 4)}
              type="services"
              height="min(380px, 50vh)"
              maxWidth="380px"
            />
          </div>

          <div className="hidden md:grid gap-4 md:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <MotionDiv 
                key={service.slug}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <Card className="h-full bg-white/[0.03] hover:border-laser/30 transition-colors">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{service.engagement || "Engagement"}</p>
                  <h3 className="mt-3 text-xl font-black text-white">{service.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-200/80">{service.summary}</p>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 min-h-[100dvh] flex flex-col justify-center py-12 md:min-h-0 md:snap-none md:py-20 scroll-mt-24">
        <MotionDiv 
          variants={{
            hidden: { opacity: 0, x: 20 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <Eyebrow className="text-electric">Digital Assets</Eyebrow>
            <h2 className="mt-4 text-[clamp(2.2rem,7vw,3.75rem)] font-black tracking-[-0.05em] text-white leading-[0.95] md:leading-none">Premium game assets, UI kits, and tools.</h2>
          </div>
          <Link href="/store" className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:text-white">
            Browse store <ArrowRight size={16} />
          </Link>
        </MotionDiv>

        {/* Mobile: Products Stack */}
        <DynamicStackedDeck 
          items={featuredProducts}
          type="products"
          height="min(500px, 60vh)"
          maxWidth="370px"
          className="mt-8 md:hidden"
        />

        <div className="hidden mt-10 md:grid gap-5 md:grid-cols-3">
          {featuredProducts.map((product) => (
            <MotionDiv 
              key={product.slug} 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <Link href={`/store/product/${product.slug}`} className="block h-full">
                <Card className="group h-full overflow-hidden p-0 shadow-lg hover:shadow-electric/10">
                  <DemoImage src={product.previewImages?.[0]} alt={product.title} label={product.category[0]} className="aspect-[4/3] border-b border-white/10" />
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <Badge>{product.version || "v1.0"}</Badge>
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{product.difficulty || "ready"}</p>
                    </div>
                    <h3 className="mt-4 text-xl font-black text-white group-hover:text-electric transition-colors">{product.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-200/80">{product.shortDesc}</p>
                    <p className="mt-5 text-2xl font-black text-orbit">{money(product.priceCents, product.currency)}</p>
                  </div>
                </Card>
              </Link>
            </MotionDiv>
          ))}
        </div>
      </MotionSection>

      <MotionSection className="site-container px-6 min-h-[100dvh] flex flex-col justify-center py-12 md:min-h-0 md:snap-none md:py-20 scroll-mt-24">
        {/* Mobile: Notes Stack */}
        <div className="md:hidden">
          <Eyebrow className="text-laser">Field notes</Eyebrow>
          <h2 className="mt-4 mb-8 text-3xl font-black tracking-[-0.05em] text-white leading-tight">Technical Insights & Engineering Notes.</h2>
          <DynamicStackedDeck 
            items={latestNotes}
            type="notes"
            height="min(480px, 55vh)"
            maxWidth="370px"
          />
        </div>

        <MotionDiv 
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] } }
          }}
          className="hidden md:block"
        >
          <Card className="overflow-hidden p-0 shadow-2xl">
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
          </Card>
        </MotionDiv>
      </MotionSection>
    </SiteShell>
  );
}
