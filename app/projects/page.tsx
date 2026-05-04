import Link from "next/link";
import { ExternalLink, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Card, Eyebrow } from "@/components/ui";
import { getProjectCards } from "@/lib/content";
import { ProjectListClient } from "@/components/project-list-client";

export default async function SimpleProjectsPage() {
  const projects = await getProjectCards();

  return (
    <SiteShell routeKey="projects">
      <section className="site-container px-6 py-20 md:py-24">
        <div className="max-w-4xl relative">
          <div className="absolute -left-8 -top-8 h-4 w-4 border-l border-t border-electric/40" />
          <Eyebrow className="text-electric font-mono text-xs uppercase tracking-widest">Built &amp; shipped</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">
            Projects & Builds
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            A curated selection of shipped products, open-source tools, and interactive demos — spanning PixiJS slot games, React web apps, e-commerce platforms, and responsive web experiences.
          </p>
        </div>

        <ProjectListClient projects={projects} />
      </section>
    </SiteShell>
  );
}
