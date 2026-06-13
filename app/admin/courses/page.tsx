import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { Edit2, Plus, ArrowLeft } from "lucide-react";
import { SyncControl } from "@/components/admin/sync-control";

export const dynamic = "force-dynamic";

async function createCourse(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const title = String(formData.get("title") || "Untitled Course");
  const slug = slugify(String(formData.get("slug") || title));
  const isFree = formData.get("isFree") === "true";
  const tags = String(formData.get("tags") || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const supabase = await createClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  // ---- New: Read optional markdown content file ----
  const file = formData.get("contentFile") as File | null;
  let markdownContent = "";
  if (file && file.size > 0) {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error("Markdown file is too large (max 2 MB).");
    }
    if (!file.name.toLowerCase().endsWith(".md")) {
      throw new Error("Only .md files are allowed for course content.");
    }
    const buffer = await file.arrayBuffer();
    markdownContent = new TextDecoder("utf-8").decode(buffer);
  }

  const { error } = await supabase.from("courses").insert({
    id: slug,
    slug,
    title,
    description: String(formData.get("description") || ""),
    instructor: String(formData.get("instructor") || "Akash Sharma"),
    duration: String(formData.get("duration") || "10 hours"),
    level: String(formData.get("level") || "Beginner"),
    category: String(formData.get("category") || "General"),
    image: String(formData.get("image") || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80"),
    url: String(formData.get("url") || ""),
    is_free: isFree,
    tags: tags,
    modules_content: [], // empty list of modules initially
    content_md: markdownContent,
  });

  if (error) {
    console.error("Failed to create course in Supabase:", error);
    throw new Error(`Failed to create course: ${error.message}`);
  }

  redirect("/admin/courses");
}

export default async function CoursesAdmin() {
  const supabase = await createClient();
  let courses: any[] = [];
  let errorMsg = "";

  if (supabase) {
    const { data, error } = await supabase
      .from("courses")
      .select("slug, title, is_free, level, instructor, duration")
      .order("created_at", { ascending: false });

    if (error) {
      errorMsg = error.message;
    } else if (data) {
      courses = data;
    }
  } else {
    errorMsg = "Supabase client not initialized.";
  }

  return (
    <div className="space-y-6">
      {/* Codebase Database Sync Control Panel */}
      <SyncControl />

      <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
        {/* Create Course Form */}
        <form action={createCourse} className="rounded-2xl border border-electric/20 bg-zinc-950 p-6 space-y-4">
        <div>
          <h1 className="text-2xl font-black text-white">Create Course</h1>
          <p className="mt-1.5 text-xs text-zinc-400">Add course metadata. You can manage modules and lessons in the editor.</p>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Course Title</label>
          <input name="title" placeholder="e.g. Next.js Web Application Mastery" required className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Slug (URL Segment)</label>
          <input name="slug" placeholder="optional-custom-slug" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Instructor Name</label>
          <input name="instructor" placeholder="Akash Sharma" defaultValue="Akash Sharma" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Level</label>
            <select name="level" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none">
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Course Duration</label>
            <input name="duration" placeholder="e.g. 15 hours" defaultValue="12 hours" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Category</label>
            <input name="category" placeholder="React / Web3 / Game Dev" defaultValue="React" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Free / Paid Access</label>
            <select name="isFree" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none">
              <option value="true">Free Course</option>
              <option value="false">Paid Course (Requires purchase key)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Cover Image URL</label>
          <input name="image" placeholder="https://images.unsplash.com/..." className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Reference Link / URL</label>
          <input name="url" placeholder="https://nextjs.org" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Tags (Comma-separated)</label>
          <input name="tags" placeholder="Next.js, React, Tailwind, fullstack" className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
          <textarea name="description" placeholder="Write course brief summary..." className="w-full min-h-24 rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm text-white focus:border-electric focus:outline-none" />
        </div>

        <button type="submit" className="w-full rounded-xl bg-electric py-3 font-bold text-black hover:brightness-95 active:scale-98 transition shadow-[0_0_20px_rgba(53,215,255,0.2)]">
          Create Course
        </button>
      </form>

      {/* Courses List */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <span>Courses</span>
          {courses.length > 0 && <span className="text-xs bg-zinc-800 text-zinc-400 px-2.5 py-1 rounded-full font-bold">{courses.length}</span>}
        </h2>

        {errorMsg ? (
          <div className="mt-4 p-4 rounded-xl border border-red-500/20 bg-red-500/5 text-red-400 text-sm font-semibold">
            Error loading database courses: {errorMsg}
          </div>
        ) : courses.length === 0 ? (
          <div className="mt-4 p-8 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/20 text-center text-zinc-500 font-medium">
            No courses found in database yet. Add your first course or run the migration script!
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {courses.map((course) => (
              <div key={course.slug} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-5 hover:border-zinc-700 transition flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-white text-md">{course.title}</h3>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                      course.is_free ? "bg-emerald-950/30 text-emerald-400 border border-emerald-900/30" : "bg-purple-950/30 text-purple-400 border border-purple-900/30"
                    }`}>
                      {course.is_free ? "Free" : "Paid"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1 font-mono">{course.slug}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-zinc-400">
                    <span>{course.level}</span>
                    <span>•</span>
                    <span>{course.duration}</span>
                    <span>•</span>
                    <span>{course.instructor}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/admin/courses/${course.slug}`} className="flex items-center gap-1 px-4.5 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-xs font-bold text-slate-200 transition">
                    <Edit2 size={13} className="text-electric" /> Edit Content
                  </Link>
                  <Link href={`/labs/course/${course.slug}`} className="px-4.5 py-2.5 rounded-xl border border-zinc-800 hover:bg-zinc-900/50 text-xs font-bold text-zinc-400 hover:text-slate-200 transition">
                    Preview
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
