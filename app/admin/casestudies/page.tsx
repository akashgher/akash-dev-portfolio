import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAllMdx, writeMdxEntry } from "@/lib/content";
import { slugify } from "@/lib/utils";

async function createCaseStudy(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const title = String(formData.get("title") || "Untitled Project");
  const slug = slugify(String(formData.get("slug") || title));
  const techStack = String(formData.get("techStack") || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  await writeMdxEntry(
    "casestudies",
    {
      title,
      slug,
      summary: String(formData.get("summary") || ""),
      client: String(formData.get("client") || ""),
      role: String(formData.get("role") || ""),
      videoUrl: String(formData.get("videoUrl") || ""),
      techStack,
      status: "published",
    },
    String(formData.get("content") || `# ${title}\n\nWrite your case study here.`)
  );

  redirect("/admin/casestudies");
}

export default async function CaseStudiesAdmin() {
  const items = await getAllMdx("casestudies", true);

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <form action={createCaseStudy} className="rounded-2xl border border-cyan-400/20 bg-zinc-950 p-6">
        <h1 className="text-2xl font-black">Create Case Study MDX</h1>
        <p className="mt-2 text-sm text-zinc-400">Writes to <code>content/casestudies/[slug].mdx</code>.</p>
        <input name="title" placeholder="Title" required className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="slug" placeholder="optional-slug" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="summary" placeholder="Summary" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="client" placeholder="Client" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="role" placeholder="Role" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="videoUrl" placeholder="Video URL" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="techStack" placeholder="Unity, Unreal, Blender" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <textarea name="content" placeholder="MDX case study content" className="mt-4 min-h-48 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <button className="mt-4 rounded-xl bg-cyan-300 px-5 py-3 font-bold text-black">Save case study</button>
      </form>

      <div>
        <h2 className="text-2xl font-bold">Case Studies</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.slug} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <b>{item.frontmatter.title}</b>
                  <p className="text-sm text-zinc-500">content/casestudies/{item.slug}.mdx</p>
                </div>
                <Link href={`/casestudies/${item.slug}`} className="text-sm text-cyan-300">View</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
