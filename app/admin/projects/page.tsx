import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { getProjectCards, saveProjectCards } from "@/lib/content";
import { slugify } from "@/lib/utils";
import { ExternalLink, Trash2 } from "lucide-react";

async function createProject(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const title = String(formData.get("title") || "Untitled Project");
  const id = slugify(String(formData.get("id") || title));

  const tagsRaw = String(formData.get("tags") || "");
  const tags = tagsRaw.split(",").map((t) => t.trim()).filter(Boolean);
  const techStackRaw = String(formData.get("techStack") || "");
  const techStack = techStackRaw.split(",").map((t) => t.trim()).filter(Boolean);
  const featuresRaw = String(formData.get("featuresList") || "");
  const featuresList = featuresRaw.split("\n").map((f) => f.trim()).filter(Boolean);

  const newProject = {
    id,
    title,
    feature: String(formData.get("feature") || ""),
    description: String(formData.get("description") || ""),
    role: String(formData.get("role") || ""),
    tags,
    techStack,
    featuresList,
    coverImage: String(formData.get("coverImage") || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80"),
    liveDemoUrl: String(formData.get("liveDemoUrl") || ""),
    sourceCodeUrl: String(formData.get("sourceCodeUrl") || ""),
  };

  const projects = await getProjectCards();
  projects.unshift(newProject);
  await saveProjectCards(projects);

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  redirect("/admin/projects");
}

async function deleteProject(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const projectId = String(formData.get("projectId"));
  const projects = await getProjectCards();
  const filtered = projects.filter((p) => p.id !== projectId);
  await saveProjectCards(filtered);

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  redirect("/admin/projects");
}

const inputClass = "mt-2 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-electric focus:outline-none focus:ring-1 focus:ring-electric/30 transition";

export default async function ProjectsAdmin() {
  const projects = await getProjectCards();

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
      {/* ── Create form ── */}
      <form action={createProject} className="rounded-2xl border border-electric/20 bg-zinc-950 p-6 space-y-4">
        <div>
          <h1 className="text-2xl font-black text-white">Add Project</h1>
          <p className="mt-1 text-sm text-zinc-400">Creates a new entry in <code className="text-electric/80">content/data/projects.json</code></p>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">Title *</label>
          <input name="title" placeholder="My Awesome Project" required className={inputClass} />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">ID / Slug</label>
          <input name="id" placeholder="auto-generated from title" className={inputClass} />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">Feature Tagline</label>
          <input name="feature" placeholder="One-liner about the project" className={inputClass} />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">Description</label>
          <textarea name="description" placeholder="Full project description…" className={`${inputClass} min-h-28`} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400">Role</label>
            <input name="role" placeholder="Lead Developer" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400">Cover Image URL</label>
            <input name="coverImage" placeholder="https://..." className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400">Tags (comma separated)</label>
            <input name="tags" placeholder="Next.js, TypeScript, PixiJS" className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400">Tech Stack (comma separated)</label>
            <input name="techStack" placeholder="Next.js, React, Node.js" className={inputClass} />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-400">Features (one per line)</label>
          <textarea name="featuresList" placeholder={"Feature 1\nFeature 2\nFeature 3"} className={`${inputClass} min-h-28`} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400">Live Demo URL</label>
            <input name="liveDemoUrl" placeholder="https://..." className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-400">Source Code URL</label>
            <input name="sourceCodeUrl" placeholder="https://github.com/..." className={inputClass} />
          </div>
        </div>

        <button className="mt-2 w-full rounded-xl bg-electric px-5 py-3 font-bold text-black transition hover:brightness-110">
          Add Project
        </button>
      </form>

      {/* ── Projects list ── */}
      <div>
        <h2 className="text-2xl font-bold text-white">
          Projects <span className="text-sm font-normal text-zinc-500">({projects.length})</span>
        </h2>
        <div className="mt-4 space-y-3">
          {projects.map((project) => (
            <div key={project.id} className="group rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition hover:border-zinc-700">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-white">{project.title}</b>
                  <p className="mt-0.5 text-xs text-zinc-500 truncate">{project.feature}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.tags?.slice(0, 4).map((tag) => (
                      <span key={tag} className="rounded-md bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {project.liveDemoUrl && (
                    <Link
                      href={project.liveDemoUrl}
                      target="_blank"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-700 text-zinc-400 transition hover:border-electric hover:text-electric"
                      title="Live demo"
                    >
                      <ExternalLink size={14} />
                    </Link>
                  )}
                  <form action={deleteProject}>
                    <input type="hidden" name="projectId" value={project.id} />
                    <button
                      type="submit"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-700 text-zinc-400 transition hover:border-red-500 hover:text-red-500"
                      title="Delete project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ))}

          {projects.length === 0 && (
            <p className="rounded-xl border border-dashed border-zinc-700 p-8 text-center text-sm text-zinc-500">
              No projects yet. Add one using the form.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
