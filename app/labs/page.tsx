import { Rocket } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { getLabs, getCourses, getSiteConfig } from "@/lib/content";
import { LabsTabNav } from "@/components/labs/labs-tab-nav";
import { LabsGalleryCard } from "@/components/labs/labs-gallery-card";
import { PaginatedCourses } from "@/components/labs/paginated-courses";
import { ResourceGalleryCard } from "@/components/labs/resource-gallery-card";
import type { Resource } from "@/components/labs/resource-card";

/* ─────────────────────────── Static data ─────────────────────────── */

const freeResources: Resource[] = [
  { title: "MDN Web Docs — Canvas API", source: "Mozilla Developer Network", url: "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API", type: "docs" },
  { title: "React Documentation", source: "react.dev", url: "https://react.dev/learn", type: "docs" },
  { title: "The Book of Shaders", source: "Patricio Gonzalez Vivo", url: "https://thebookofshaders.com/", type: "tutorial" },
  { title: "freeCodeCamp — JavaScript", source: "freeCodeCamp", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/", type: "tutorial" },
  { title: "Three.js Journey — Free Lessons", source: "Bruno Simon", url: "https://threejs-journey.com/", type: "video" },
  { title: "Next.js Official Tutorial", source: "Vercel", url: "https://nextjs.org/learn", type: "tutorial" },
  { title: "CS50's Intro to AI with Python", source: "Harvard / edX", url: "https://cs50.harvard.edu/ai/", type: "video" },
  { title: "TypeScript Handbook", source: "typescriptlang.org", url: "https://www.typescriptlang.org/docs/handbook/", type: "docs" },
  { title: "Eloquent JavaScript (3rd Edition)", source: "Marijn Haverbeke", url: "https://eloquentjavascript.net/", type: "article" },
  { title: "PixiJS Guides & Tutorials", source: "PixiJS", url: "https://pixijs.com/guides", type: "docs" },
  { title: "Prompt Engineering Guide", source: "DAIR.AI", url: "https://www.promptingguide.ai/", type: "article" },
  { title: "WebGL Fundamentals", source: "webglfundamentals.org", url: "https://webglfundamentals.org/", type: "tutorial" },
];

/* ─────────────────────────── Page ─────────────────────────── */

export default async function LabsPage() {
  const [labs, courses] = await Promise.all([
    getLabs(),
    getCourses(),
  ]);

  const featuredLabs = labs.filter((l) => l.category === "featured");
  const aiLabs = labs.filter((l) => l.category === "ai");
  const webappLabs = labs.filter((l) => l.category === "webapp");
  const allExperiments = [...featuredLabs, ...aiLabs];

  return (
    <SiteShell routeKey="labs" hideFooter>
      <LabsTabNav
        sections={{
          /* ── Tab 1: Web Experiments ── */
          experiments: (
            <div className="site-container px-6 py-6">
              <SectionHeader
                label="Experiments & Simulations"
                count={`${allExperiments.length} interactive demos`}
                accent="#bca8ff"
              />
              <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {allExperiments.map((lab) => (
                  <LabsGalleryCard key={lab.slug} lab={lab} accent="#bca8ff" />
                ))}
              </div>
            </div>
          ),

          /* ── Tab 2: Web Apps ── */
          webapps: (
            <div className="site-container px-6 py-6">
              <SectionHeader
                label="Web Applications"
                count={`${webappLabs.length} browser apps & tools`}
                accent="#79e5c3"
              />
              {webappLabs.length > 0 ? (
                <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {webappLabs.map((lab) => (
                    <LabsGalleryCard key={lab.slug} lab={lab} accent="#79e5c3" />
                  ))}
                </div>
              ) : (
                <EmptyState accent="#79e5c3" title="Coming soon" description="Web apps will appear here." />
              )}
            </div>
          ),

          /* ── Tab 3: Courses & Learning (paginated) ── */
          courses: (
            <div className="site-container px-6 py-6">
              <SectionHeader
                label="Courses & Learning"
                count={`${courses.length} learning paths`}
                accent="#e879f9"
              />
              {courses.length > 0 ? (
                <PaginatedCourses courses={courses} />
              ) : (
                <EmptyState accent="#e879f9" title="Coming soon" description="Courses will appear here." />
              )}
            </div>
          ),

          /* ── Tab 4: Resources ── */
          resources: (
            <div className="site-container px-6 py-6">
              <SectionHeader
                label="Free Resources"
                count={`${freeResources.length} curated links`}
                accent="#7fd4ff"
              />
              <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {freeResources.map((resource) => (
                  <ResourceGalleryCard key={resource.url} resource={resource} />
                ))}
              </div>
            </div>
          ),
        }}
      />
    </SiteShell>
  );
}

/* ─────────────────────────── Helpers ─────────────────────────── */

function SectionHeader({ label, count, accent }: { label: string; count: string; accent: string }) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
        {label}
      </p>
      <p className="mt-1 text-sm text-slate-400">{count}</p>
    </div>
  );
}

function EmptyState({ accent, title, description }: { accent: string; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white/[0.02] py-20 text-center">
      <div
        className="mb-4 grid h-12 w-12 place-items-center rounded-xl"
        style={{ background: `${accent}14`, color: accent }}
      >
        <Rocket size={20} />
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-xs text-slate-500">{description}</p>
    </div>
  );
}
