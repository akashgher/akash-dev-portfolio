import { ArrowRight, CheckCircle } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Badge, Card, Eyebrow, Input, Textarea } from "@/components/ui";
import { getServices, getTestimonials, getSiteConfig } from "@/lib/content";
import { LucideIcon } from "@/components/media";

export default async function StudioPage(props: { searchParams: Promise<{ sent?: string }> }) {
  const searchParams = await props.searchParams;
  const isSent = searchParams?.sent === '1';
  const [services, testimonials, siteConfig] = await Promise.all([
    getServices(), 
    getTestimonials(),
    getSiteConfig()
  ]);

  const { studio } = siteConfig;

  return (
    <SiteShell routeKey="studio">
      <section className="site-container grid gap-10 px-6 py-20 md:py-24 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <Eyebrow>studio.sky.in</Eyebrow>
          <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{studio.title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/80">
            {studio.description}
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {studio.stats.map((stat) => (
              <Card key={stat.value}>
                <LucideIcon name={stat.icon} className={`text-${stat.accent}`} />
                <p className="mt-5 text-3xl font-black text-white">{stat.value}</p>
                <p className="mt-2 text-sm text-slate-200/80">{stat.text}</p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-0">
          <div className="border-b border-white/10 p-6">
            <h2 className="text-2xl font-black text-white">Start a project</h2>
            <p className="mt-2 text-sm leading-6 text-slate-200/80">Looking to bring your next big idea to life? Fill out the details below, and let's discuss how we can build a high-performance web experience tailored to your needs.</p>
          </div>
          {isSent ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--shell-accent-soft)] text-[color:var(--shell-accent)]">
                <CheckCircle size={32} />
              </div>
              <h3 className="text-2xl font-black text-white">Inquiry Sent Successfully!</h3>
              <p className="mt-2 text-slate-400">Thanks for reaching out. We will get back to you shortly.</p>
            </div>
          ) : (
            <form action="/api/leads" method="post" className="grid gap-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input name="name" required placeholder="Your name" />
                <Input name="email" required type="email" placeholder="Email" />
                <Input name="company" placeholder="Company" />
                <Input name="budget" placeholder="Budget range" />
              </div>
              <Textarea name="message" required placeholder="Tell us about the game, campaign, or product experience you want to build" className="min-h-36" />
              <button className="inline-flex w-fit items-center gap-2 rounded-full bg-[color:var(--shell-accent)] px-6 py-3 text-sm font-black text-[color:var(--shell-accent-contrast)] transition hover:-translate-y-0.5 shadow-lg shadow-[color:var(--shell-accent-soft)]">
                Submit inquiry <ArrowRight size={16} />
              </button>
            </form>
          )}
        </Card>
      </section>

      <section className="site-container px-6 pb-24">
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

      <section className="site-container px-6 pb-24">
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
