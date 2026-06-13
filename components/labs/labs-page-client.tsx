"use client";

import { useState, useEffect, useRef } from "react";
import { Rocket } from "lucide-react";
import { LabsTabNav } from "@/components/labs/labs-tab-nav";
import { LabsGalleryCard } from "@/components/labs/labs-gallery-card";
import { PaginatedCourses } from "@/components/labs/paginated-courses";
import { ResourceGalleryCard } from "@/components/labs/resource-gallery-card";
import { NewLabsUi } from "@/components/labs/new-labs-ui";
import type { LabExperiment, Course } from "@/lib/content";
import type { Resource } from "@/components/labs/resource-card";
import { LazyCard } from "@/components/ui/lazy-card";
import {
  CourseCardSkeleton,
  LabsGalleryCardSkeleton,
  ResourceGalleryCardSkeleton,
} from "@/components/ui/skeleton";

export const freeResources: Resource[] = [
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

function CoursesTabWrapper({
  courses,
  loading,
  onLoadCourses,
}: {
  courses: Course[];
  loading: boolean;
  onLoadCourses: () => void;
}) {
  useEffect(() => {
    onLoadCourses();
  }, [onLoadCourses]);

  return (
    <div className="site-container px-6 py-6">
      <SectionHeader
        label="Courses & Learning"
        count={loading ? "Loading courses..." : `${courses.length} learning paths`}
        accent="#e879f9"
      />
      {loading ? (
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : courses.length > 0 ? (
        <PaginatedCourses courses={courses} />
      ) : (
        <EmptyState accent="#e879f9" title="Coming soon" description="Courses will appear here." />
      )}
    </div>
  );
}

export function LabsPageClient({
  labs,
  initialCourses = [],
}: {
  labs: LabExperiment[];
  initialCourses?: Course[];
}) {
  const [uiMode, setUiMode] = useState<"classic" | "showcase">("showcase");
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const fetchInitiated = useRef(false);

  const fetchCourses = () => {
    if (fetchInitiated.current) return;
    fetchInitiated.current = true;
    setLoading(true);
    fetch("/api/courses")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCourses(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    setIsLoaded(true);

    // Fetch courses in the background after 1.5 seconds to prevent blocking initial render
    const timer = setTimeout(() => {
      fetchCourses();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const featuredLabs = labs.filter((l) => l.category === "featured");
  const aiLabs = labs.filter((l) => l.category === "ai");
  const webappLabs = labs.filter((l) => l.category === "webapp");
  const allExperiments = [...featuredLabs, ...aiLabs];

  return (
    <div className="w-full flex flex-col min-h-screen">
      {/* Dynamic Toggle Button on Top */}
      <div className="w-full flex justify-center md:justify-end px-6 pt-6 pb-2 z-50 relative">
        <div className="inline-flex rounded-full bg-slate-100 dark:bg-white/[0.04] p-1 border border-slate-200/50 dark:border-white/10 shadow-inner">
          <button
            onClick={() => setUiMode("showcase")}
            className={`rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-300
              ${uiMode === "showcase"
                ? "bg-slate-800 dark:bg-white/15 text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"}`}
          >
            Labs Showcase
          </button>
          <button
            onClick={() => setUiMode("classic")}
            className={`rounded-full px-5 py-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-300
              ${uiMode === "classic"
                ? "bg-slate-800 dark:bg-white/15 text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"}`}
          >
            Classic Grid
          </button>
        </div>
      </div>

      {/* Conditional UI View */}
      {uiMode === "showcase" ? (
        <NewLabsUi labs={labs} courses={courses} onLoadCourses={fetchCourses} />
      ) : (
        <LabsTabNav
          sections={{
            /* ── Tab 1: Web Experiments (Visible immediately) ── */
            experiments: (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Experiments & Simulations"
                  count={`${allExperiments.length} interactive demos`}
                  accent="#bca8ff"
                />
                <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {allExperiments.map((lab) => (
                    <LazyCard key={lab.slug} skeleton={<LabsGalleryCardSkeleton />}>
                      <LabsGalleryCard lab={lab} accent="#bca8ff" />
                    </LazyCard>
                  ))}
                </div>
              </div>
            ),

            /* ── Tab 2: Web Apps (Deferred render) ── */
            webapps: isLoaded ? (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Web Applications"
                  count={`${webappLabs.length} browser apps & tools`}
                  accent="#79e5c3"
                />
                {webappLabs.length > 0 ? (
                  <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {webappLabs.map((lab) => (
                      <LazyCard key={lab.slug} skeleton={<LabsGalleryCardSkeleton />}>
                        <LabsGalleryCard lab={lab} accent="#79e5c3" />
                      </LazyCard>
                    ))}
                  </div>
                ) : (
                  <EmptyState accent="#79e5c3" title="Coming soon" description="Web apps will appear here." />
                )}
              </div>
            ) : (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Web Applications"
                  count={`${webappLabs.length} browser apps & tools`}
                  accent="#79e5c3"
                />
                <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <LabsGalleryCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ),

            /* ── Tab 3: Courses & Learning (Deferred render & loading triggers) ── */
            courses: isLoaded ? (
              <CoursesTabWrapper courses={courses} loading={loading} onLoadCourses={fetchCourses} />
            ) : (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Courses & Learning"
                  count="Loading courses..."
                  accent="#e879f9"
                />
                <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <CourseCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ),

            /* ── Tab 4: Resources (Deferred render) ── */
            resources: isLoaded ? (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Free Resources"
                  count={`${freeResources.length} curated links`}
                  accent="#7fd4ff"
                />
                <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {freeResources.map((resource) => (
                    <LazyCard key={resource.url} skeleton={<ResourceGalleryCardSkeleton />}>
                      <ResourceGalleryCard resource={resource} />
                    </LazyCard>
                  ))}
                </div>
              </div>
            ) : (
              <div className="site-container px-6 py-6">
                <SectionHeader
                  label="Free Resources"
                  count={`${freeResources.length} curated links`}
                  accent="#7fd4ff"
                />
                <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ResourceGalleryCardSkeleton key={i} />
                  ))}
                </div>
              </div>
            ),
          }}
        />
      )}
    </div>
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
