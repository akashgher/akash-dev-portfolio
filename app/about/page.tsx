import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Card, Eyebrow } from "@/components/ui";
import { getSiteConfig } from "@/lib/content";
import { LucideIcon } from "@/components/media";
import dynamic from "next/dynamic";

const TechOrbit = dynamic(() => import("@/components/tech-orbit").then((mod) => mod.TechOrbit), {
  loading: () => <div className="h-[740px] w-full rounded-[2.5rem] bg-[#161122]/40 animate-pulse" />,
});

const CareerTimeline = dynamic(
  () => import("@/components/CareerTimeline").then((mod) => mod.CareerTimeline),
  {
    loading: () => (
      <div className="mx-auto h-[480px] w-full max-w-2xl animate-pulse rounded-[1.75rem] bg-[#161122]/40" />
    ),
  },
);

export default async function AboutPage() {
  const config = await getSiteConfig();
  const { about } = config;

  return (
    <SiteShell routeKey="about">
      <section className="site-container grid gap-10 px-6 py-20 md:py-24 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Eyebrow className="text-laser">Creator profile</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{about.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            {about.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/studio" className="inline-flex items-center gap-2 rounded-full bg-orbit px-5 py-3 text-sm font-black text-[#25110d] transition hover:bg-white">
              Work together <ArrowRight size={16} />
            </Link>
            <a 
              href="/cv.pdf" 
              download 
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-black text-white transition hover:bg-white/10 hover:border-white/40"
            >
              Download Resume <Download size={16} />
            </a>
          </div>
        </div>

        <div className="grid gap-4">
          {about.stats.map((stat) => (
            <Card key={stat.title}>
              <LucideIcon name={stat.icon} className={`text-${stat.accent}`} />
              <h2 className="mt-5 text-2xl font-black text-white">{stat.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-200/80">{stat.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ── Career Journey / Timeline ─────────────────── */}
      <section id="timeline" className="site-container px-6 py-20 md:py-32">
        <CareerTimeline timelineData={config.careerTimeline ?? []} />
      </section>

      <section className="site-container px-6 py-20 md:py-32">
        <div className="mb-12 text-center">
          <Eyebrow className="text-electric">Technical Ecosystem</Eyebrow>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-white md:text-5xl">My Core Stack</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-400">
            A diverse toolkit built for high-performance web applications, immersive games, and scalable digital products.
          </p>
        </div>
        
        <TechOrbit stack={about.stack} />
      </section>
    </SiteShell>
  );
}
