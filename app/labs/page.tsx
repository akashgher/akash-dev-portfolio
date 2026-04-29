import { Activity, Atom, Binary, Orbit, Rocket, Telescope, Waves } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { GravityLabConsole } from "@/components/labs/gravity-lab-console";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getLabs, getSiteConfig } from "@/lib/content";

const physicsIdeas = [
  {
    icon: <Atom size={18} />,
    title: "General relativity language",
    text: "Curvature tensors, geodesic paths, frame dragging, and event-horizon typography make the labs route feel like a sci-fi research vessel rather than a plain portfolio page.",
  },
  {
    icon: <Waves size={18} />,
    title: "Gravity as interface drama",
    text: "Attractors, orbital resonance, redshift bloom, and wave shear become motion design primitives for menus, cards, and real-time experiment panels.",
  },
  {
    icon: <Binary size={18} />,
    title: "Interactive systems mindset",
    text: "The page now includes a working client-side observatory panel so the Labs section behaves like a playful prototype instead of a static showcase.",
  },
];

const anomalyDeck = [
  {
    icon: <Orbit className="text-[#7fd4ff]" />,
    title: "Geodesic route mapper",
    text: "Visualize how probes choose shortest paths inside warped space and turn those routes into puzzle patterns or tactical movement lines.",
  },
  {
    icon: <Activity className="text-[#bca8ff]" />,
    title: "Spacetime wave monitor",
    text: "Use ripple-driven overlays to hint at distant collisions, signal lag, and cosmic-scale events that alter the feel of the interface.",
  },
  {
    icon: <Telescope className="text-[#79e5c3]" />,
    title: "Lensing photo wall",
    text: "Gallery cards are treated like observation plates with descriptive metadata, focus labels, and science-fiction presentation details.",
  },
  {
    icon: <Rocket className="text-[#ffcf70]" />,
    title: "Orbital toy systems",
    text: "Each concept can evolve into an HTML5 game toy, onboarding scene, shader study, or motion-driven portfolio experiment for future builds.",
  },
];

const terminology = [
  "curvature tensor",
  "geodesic drift",
  "frame dragging",
  "event horizon",
  "escape velocity",
  "orbital resonance",
  "redshift bloom",
  "spacetime shear",
  "gravitational lensing",
  "cosmic background noise",
  "singularity core",
  "tidal distortion",
];

export default async function LabsPage() {
  const [labs, siteConfig] = await Promise.all([getLabs(), getSiteConfig()]);
  const [featured, ...rest] = labs;

  return (
    <SiteShell routeKey="labs">
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_.95fr] lg:items-end">
          <div>
            <Eyebrow className="text-[#7fd4ff]">Physics playground / labs.sky.in</Eyebrow>
            <h1 className="mt-4 max-w-5xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">
              Mind-bending space experiments, gravity toys, and cosmos-first sci-fi interaction systems.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200/80">
              The Labs route now behaves like an observatory deck for advanced creative coding ideas. It mixes relativity-flavored content, physics terminology, responsive interaction design, and polished gallery systems for future HTML5, PixiJS, shader, or WebGL experiments.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {terminology.slice(0, 6).map((term) => (
                <Badge key={term} className="border-[#7fd4ff]/20 bg-[#7fd4ff]/10 text-[#dff5ff]">
                  {term}
                </Badge>
              ))}
            </div>
          </div>
          <Card className="overflow-hidden p-0">
            <DemoImage
              src="https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1600&q=80"
              alt="Observatory style space demo"
              tone="cosmos"
              label="Theme preset: cosmos"
              className="min-h-[320px] border-b border-white/10"
            />
            <div className="grid gap-0 sm:grid-cols-4">
              <Metric value="7" label="lab scenarios" />
              <Metric value="3" label="interactive modes" />
              <Metric value="12" label="physics terms" />
              <Metric value="60 fps" label="target feel" />
            </div>
          </Card>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {physicsIdeas.map((item) => (
            <Card key={item.title}>
              {siteConfig.icons.sections.enabled && siteConfig.icons.sections.labsCards ? (
                <div className="mb-5 grid h-11 w-11 place-items-center rounded-2xl border border-[#7fd4ff]/20 bg-[#7fd4ff]/10 text-[#7fd4ff]">
                  {item.icon}
                </div>
              ) : null}
              <h2 className="break-words text-lg font-black leading-tight text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-200/80">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <Eyebrow className="text-[#bca8ff]">Live interaction system</Eyebrow>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
              Black-hole console with orbital probes and lensing modes.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-200/80">
              This module is intentionally more advanced and interactive: move your cursor over the field, switch simulation modes, and use the console as a prototype reference for future gameplay or immersive portfolio sections.
            </p>
          </div>
        </div>

        <GravityLabConsole />
      </section>

      {featured ? (
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <Eyebrow className="text-[#bca8ff]">Featured simulation</Eyebrow>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
                {featured.title}
              </h2>
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="grid gap-0 lg:grid-cols-[1.15fr_.85fr]">
              <DemoImage
                src={featured.image}
                alt={featured.title}
                tone="cosmos"
                className="min-h-[460px] border-b border-white/10 lg:border-b-0 lg:border-r"
                label={featured.focus}
              />
              <div className="p-8">
                <div className="flex flex-wrap gap-2">
                  {(featured.tags || []).map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
                <p className="mt-6 text-xs uppercase tracking-[0.26em] text-slate-400">{featured.status}</p>
                <p className="mt-4 text-lg leading-8 text-slate-200/80">{featured.summary}</p>
                <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                  {(featured.metrics || []).map((metric) => (
                    <div key={metric.label} className="min-w-0 rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
                      <p className="text-2xl font-black leading-none text-white">{metric.value}</p>
                      <p className="mt-2 break-words text-[10px] uppercase leading-5 tracking-[0.16em] text-slate-400">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <Eyebrow className="text-[#7fd4ff]">Experiment gallery</Eyebrow>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
              Sci-fi concept studies with gallery-style observation cards.
            </h2>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((lab) => (
            <Card key={lab.slug} className="group flex h-full flex-col overflow-hidden p-0 ring-1 ring-white/[0.03]">
              <DemoImage
                src={lab.image}
                alt={lab.title}
                tone="cosmos"
                className="aspect-[16/10] border-b border-white/10"
                label={lab.focus}
              />
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap gap-2">
                  {(lab.tags || []).map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
                <h3 className="mt-5 text-3xl font-black tracking-tight text-white group-hover:text-[#7fd4ff]">
                  {lab.title}
                </h3>
                <p className="mt-3 text-pretty leading-7 text-slate-200/80">{lab.summary}</p>
                <div className="mt-auto grid grid-cols-2 gap-3 pt-6 sm:grid-cols-3">
                  {(lab.metrics || []).map((metric) => (
                    <div key={metric.label} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.055] p-3 backdrop-blur-sm">
                      <p className="break-words text-lg font-black leading-tight text-white">{metric.value}</p>
                      <p className="mt-2 break-words text-[10px] uppercase leading-4 tracking-[0.12em] text-slate-400">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8">
          <Eyebrow className="text-[#79e5c3]">Theory modules</Eyebrow>
          <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">
            Extra anomaly systems for a richer cosmic lab vibe.
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {anomalyDeck.map((item) => (
            <Card key={item.title}>
              {siteConfig.icons.sections.enabled && siteConfig.icons.sections.labsCards ? item.icon : null}
              <h3 className={siteConfig.icons.sections.enabled && siteConfig.icons.sections.labsCards ? "mt-5 text-2xl font-black text-white" : "text-2xl font-black text-white"}>{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-200/80">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <Card className="p-8 md:p-10">
          <Eyebrow className="text-[#ffcf70]">Lexicon cloud</Eyebrow>
          <h2 className="mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] text-white md:text-5xl">
            Vocabulary from the physics deck, ready for content art direction.
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            {terminology.map((term, index) => (
              <span
                key={term}
                className="rounded-full border px-4 py-2 text-sm font-semibold"
                style={{
                  borderColor: index % 3 === 0 ? "rgba(127,212,255,0.24)" : index % 3 === 1 ? "rgba(188,168,255,0.24)" : "rgba(121,229,195,0.24)",
                  background: index % 3 === 0 ? "rgba(127,212,255,0.10)" : index % 3 === 1 ? "rgba(188,168,255,0.10)" : "rgba(121,229,195,0.10)",
                  color: "#eef7ff",
                }}
              >
                {term}
              </span>
            ))}
          </div>
        </Card>
      </section>
    </SiteShell>
  );
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-white/10 p-5 sm:border-t-0 sm:border-l first:sm:border-l-0">
      <p className="text-2xl font-black leading-none text-white">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
    </div>
  );
}
