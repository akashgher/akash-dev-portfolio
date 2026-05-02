import Link from "next/link";
import { ArrowRight, Boxes, Gamepad2, PenTool, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Hero } from "@/components/hero";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getAllProducts, getServices, getSiteConfig } from "@/lib/content";
import { money } from "@/lib/utils";

const principles = [
  {
    icon: <Gamepad2 size={18} />,
    title: "Play-first interaction",
    text: "Every screen is treated like a playable surface with clarity, rhythm, and feedback at the center.",
  },
  {
    icon: <Sparkles size={18} />,
    title: "Vibrant creative direction",
    text: "Warm gradients, arcade color, demo imagery, and motion-rich layouts create a more expressive HTML5 game developer identity.",
  },
  {
    icon: <Boxes size={18} />,
    title: "Store and content ready",
    text: "Projects, articles, and product packs all run from MDX and JSON with lightweight authoring and flexible routes.",
  },
];

export default async function HomePage() {
  const [casestudies, products, blogs, writings, services, siteConfig] = await Promise.all([
    getAllMdx("casestudies"),
    getAllProducts(),
    getAllMdx("blogs"),
    getAllMdx("writings"),
    getServices(),
    getSiteConfig(),
  ]);

  const featuredCaseStudies = casestudies.filter((casestudy) => casestudy.frontmatter.featured).slice(0, 3);
  const featuredProducts = products.filter((product) => product.featured).slice(0, 3);
  const latestNotes = [...blogs.slice(0, 2), ...writings.slice(0, 1)];

  return (
    <SiteShell routeKey="home">
      <Hero />

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {principles.map((item) => (
            <Card key={item.title} className="group">
              {siteConfig.icons.sections.enabled && siteConfig.icons.sections.homeCards ? (
                <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl border border-orbit/25 bg-orbit/10 text-orbit transition group-hover:bg-orbit group-hover:text-[#25110d]">
                  {item.icon}
                </div>
              ) : null}
              <h3 className="text-xl font-black tracking-tight text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-200/80">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>Selected work</Eyebrow>
            <h2 className="mt-4 max-w-3xl text-balance text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
              HTML5 games, interface systems, creative tools, and launch-ready web experiences.
            </h2>
          </div>
          <Link href="/casestudies" className="inline-flex items-center gap-2 text-sm font-bold text-orbit hover:text-white">
            View all case studies <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {featuredCaseStudies.map((casestudy, index) => {
            const isFeatured = index === 0;
            return (
              <Link href={`/casestudies/${casestudy.slug}`} key={casestudy.slug} className={isFeatured ? "lg:col-span-2" : ""}>
                <Card className="group relative h-full overflow-hidden p-0 transition-all duration-500 hover:ring-2 hover:ring-orbit/40 hover:-translate-y-1 hover:shadow-2xl hover:shadow-orbit/20">
                  <div className={isFeatured ? "grid gap-0 lg:grid-cols-[1.1fr_1fr] h-full" : "flex flex-col h-full"}>
                    <DemoImage src={casestudy.frontmatter.coverImage} alt={casestudy.frontmatter.title} label={casestudy.frontmatter.discipline || "Case study"} className={`border-b border-white/10 ${isFeatured ? 'h-64 lg:h-full lg:border-b-0 lg:border-r min-h-[300px]' : 'aspect-[16/9] shrink-0'}`} />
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
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <Card className="bg-white/[0.04]">
            <Eyebrow className="text-laser">Studio capabilities</Eyebrow>
            <h2 className="mt-4 text-balance text-4xl font-black tracking-[-0.05em] text-white">From playful prototype to polished product surface.</h2>
            <p className="mt-5 text-pretty leading-7 text-slate-200/80">
              The studio section is ready to pitch services for browser games, campaign microsites, and high-energy launch pages with a brighter creative tone.
            </p>
            <Link href="/studio" className="mt-8 inline-flex items-center gap-2 rounded-full border border-laser/30 px-5 py-3 text-sm font-bold text-laser transition hover:bg-laser hover:text-[#25110d]">
              Open studio <ArrowRight size={16} />
            </Link>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            {services.slice(0, 4).map((service) => (
              <Card key={service.slug}>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{service.engagement || "Engagement"}</p>
                <h3 className="mt-3 text-xl font-black text-white">{service.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-200/80">{service.summary}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow className="text-electric">Asset marketplace</Eyebrow>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">Sprite packs, UI kits, shaders, and creator-ready drops.</h2>
          </div>
          <Link href="/store" className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:text-white">
            Browse store <ArrowRight size={16} />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {featuredProducts.map((product) => (
            <Link href={`/store/product/${product.slug}`} key={product.slug}>
              <Card className="group h-full overflow-hidden p-0">
                <DemoImage src={product.previewImages?.[0]} alt={product.title} label={product.category[0]} className="aspect-[4/3] border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Badge>{product.version || "v1.0"}</Badge>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{product.difficulty || "ready"}</p>
                  </div>
                  <h3 className="mt-4 text-xl font-black text-white group-hover:text-electric">{product.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-200/80">{product.shortDesc}</p>
                  <p className="mt-5 text-2xl font-black text-orbit">{money(product.priceCents, product.currency)}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[0.75fr_1.25fr]">
            <div className="border-b border-white/10 p-8 lg:border-b-0 lg:border-r">
              <Eyebrow className="text-laser">Field notes</Eyebrow>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white">Writing about game feel and creative engineering.</h2>
              <p className="mt-4 text-sm leading-6 text-slate-200/80">Notes on PixiJS workflows, interface juice, asset previews, and maintaining fast iteration with a file-based system.</p>
            </div>
            <div className="grid divide-y divide-white/10">
              {latestNotes.map((note) => (
                <Link key={`${note.frontmatter.slug}-${note.frontmatter.title}`} href={`/${blogs.some((blog) => blog.slug === note.slug) ? "blogs" : "writings"}/${note.slug}`} className="group grid gap-5 p-6 transition hover:bg-white/[0.04] sm:grid-cols-[160px_1fr_auto] sm:items-center">
                  <DemoImage src={note.frontmatter.coverImage} alt={note.frontmatter.title} className="h-28 rounded-3xl border border-white/10" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{note.frontmatter.publishedAt}</p>
                    <h3 className="mt-2 text-xl font-black text-white group-hover:text-laser">{note.frontmatter.title}</h3>
                    <p className="mt-2 max-w-2xl text-sm text-slate-200/80">{note.frontmatter.excerpt}</p>
                  </div>
                  <PenTool className="hidden text-slate-500 group-hover:text-laser sm:block" size={22} />
                </Link>
              ))}
            </div>
          </div>
        </Card>
      </section>
    </SiteShell>
  );
}
