import Link from "next/link";
import { ArrowRight, Braces, Gamepad2, Layers3 } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Card, Eyebrow } from "@/components/ui";

const stack = [
  ["Frontend", "Next.js, React, Tailwind, Framer Motion, PixiJS, R3F"],
  ["Game craft", "PixiJS, Phaser-friendly UI, Unity, Blender, shaders, VFX"],
  ["Systems", "Content pipelines, asset stores, admin workflows, launch pages"],
];

export default function AboutPage() {
  return (
    <SiteShell routeKey="about">
      <section className="site-container grid gap-10 px-6 py-20 md:py-24 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Eyebrow className="text-laser">Creator profile</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">Crafting high-performance web experiences and immersive browser games.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            I am a senior frontend engineer and game developer with a passion for building interactive worlds. With over 5 years of experience in the industry, I specialize in bridging the gap between traditional web development and high-performance game engineering. My goal is to create products that are not only functional but also deeply engaging and delightful to use.
          </p>
          <Link href="/studio" className="mt-8 inline-flex items-center gap-2 rounded-full bg-orbit px-5 py-3 text-sm font-black text-[#25110d] transition hover:bg-white">
            Work together <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4">
          <Card>
            <Gamepad2 className="text-orbit" />
            <h2 className="mt-5 text-2xl font-black text-white">Gameplay & Interaction</h2>
            <p className="mt-3 text-sm leading-6 text-slate-200/80">I specialize in creating fluid, responsive interaction models and gameplay mechanics that feel "juicy" and intuitive.</p>
          </Card>
          <Card>
            <Braces className="text-electric" />
            <h2 className="mt-5 text-2xl font-black text-white">Full-Stack Capabilities</h2>
            <p className="mt-3 text-sm leading-6 text-slate-200/80">From building complex frontend architectures in React to developing robust backend services and game servers.</p>
          </Card>
          <Card>
            <Layers3 className="text-laser" />
            <h2 className="mt-5 text-2xl font-black text-white">Technical Art & Tools</h2>
            <p className="mt-3 text-sm leading-6 text-slate-200/80">I bridge the gap between art and code, developing custom shaders, asset pipelines, and internal tools for creative teams.</p>
          </Card>
        </div>
      </section>

      <section className="site-container px-6 py-20 md:py-24">
        <div className="grid gap-5 md:grid-cols-3">
          {stack.map(([label, text]) => (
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
