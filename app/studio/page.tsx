import { ArrowRight, Radar, Sparkles } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Badge, Card, Eyebrow, Input, Textarea } from "@/components/ui";
import { getServices, getTestimonials } from "@/lib/content";

export default async function StudioPage() {
  const [services, testimonials] = await Promise.all([getServices(), getTestimonials()]);

  return (
    <SiteShell routeKey="studio">
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:py-24 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <Eyebrow>studio.sky.in</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">A small creative technology studio for browser games, launch visuals, and playful digital products.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            We combine game feel, bright art direction, technical implementation, and polished web presentation to turn ideas into memorable interactive experiences.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <Card>
              <Radar className="text-orbit" />
              <p className="mt-5 text-3xl font-black text-white">2-6 weeks</p>
              <p className="mt-2 text-sm text-slate-200/80">Typical sprint length for HTML5 mini-games, campaign microsites, and creator storefront systems.</p>
            </Card>
            <Card>
              <Sparkles className="text-laser" />
              <p className="mt-5 text-3xl font-black text-white">Launch-ready</p>
              <p className="mt-2 text-sm text-slate-200/80">Deliverables are structured so they can move from prototype to live site without rewrites.</p>
            </Card>
          </div>
        </div>

        <Card className="p-0">
          <div className="border-b border-white/10 p-6">
            <h2 className="text-2xl font-black text-white">Start a project</h2>
            <p className="mt-2 text-sm leading-6 text-slate-200/80">Submissions are saved to <code>content/data/leads.json</code> for local development. Swap the route for Resend, Formspree, Airtable, or Supabase later.</p>
          </div>
          <form action="/api/leads" method="post" className="grid gap-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input name="name" required placeholder="Your name" />
              <Input name="email" required type="email" placeholder="Email" />
              <Input name="company" placeholder="Company" />
              <Input name="budget" placeholder="Budget range" />
            </div>
            <Textarea name="message" required placeholder="Tell us about the game, campaign, or product experience you want to build" className="min-h-36" />
            <button className="inline-flex w-fit items-center gap-2 rounded-full bg-orbit px-6 py-3 text-sm font-black text-[#25110d] transition hover:-translate-y-0.5 hover:bg-white">
              Submit inquiry <ArrowRight size={16} />
            </button>
          </form>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow className="text-laser">Services</Eyebrow>
            <h2 className="mt-4 max-w-3xl text-4xl font-black tracking-[-0.05em] text-white md:text-6xl">What the studio can ship.</h2>
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <Card key={service.slug} className="h-full">
              <Badge>{service.engagement || "Sprint"}</Badge>
              <h3 className="mt-5 text-2xl font-black tracking-tight text-white">{service.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-200/80">{service.summary}</p>
              {service.deliverables?.length ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {service.deliverables.slice(0, 4).map((item) => <Badge key={item}>{item}</Badge>)}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <Card className="p-0">
          <div className="border-b border-white/10 p-7">
            <Eyebrow className="text-electric">Client notes</Eyebrow>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.05em] text-white">Trusted for pace, clarity, and character.</h2>
          </div>
          <div className="grid divide-y divide-white/10 md:grid-cols-3 md:divide-x md:divide-y-0">
            {testimonials.map((item) => (
              <blockquote key={`${item.name}-${item.company}`} className="p-7">
                <p className="text-pretty leading-7 text-slate-100/90">{item.quote}</p>
                <footer className="mt-5 text-sm text-slate-400">
                  <span className="font-bold text-white">{item.name}</span>
                  <br />
                  {item.role ? `${item.role}, ` : ""}{item.company}
                </footer>
              </blockquote>
            ))}
          </div>
        </Card>
      </section>
    </SiteShell>
  );
}
