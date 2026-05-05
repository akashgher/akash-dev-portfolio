import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Card, Eyebrow } from "@/components/ui";
import { getSiteConfig } from "@/lib/content";
import { LucideIcon } from "@/components/media";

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
          <Link href="/studio" className="mt-8 inline-flex items-center gap-2 rounded-full bg-orbit px-5 py-3 text-sm font-black text-[#25110d] transition hover:bg-white">
            Work together <ArrowRight size={16} />
          </Link>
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

      <section className="site-container px-6 py-20 md:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          {about.stack.map(([label, text]) => (
            <Card key={label}>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
              <p className="mt-3 text-lg font-bold leading-7 text-white">{text}</p>
            </Card>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
