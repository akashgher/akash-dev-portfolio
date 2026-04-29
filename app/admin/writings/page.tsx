import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAllMdx, writeMdxEntry } from "@/lib/content";
import { slugify } from "@/lib/utils";

async function createWriting(formData: FormData) {
  "use server";
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorized");

  const title = String(formData.get("title") || "Untitled Writing");
  const slug = slugify(String(formData.get("slug") || title));

  await writeMdxEntry(
    "writings",
    {
      title,
      slug,
      excerpt: String(formData.get("excerpt") || ""),
      status: "published",
    },
    String(formData.get("content") || `# ${title}\n\nWrite your design note here.`)
  );

  redirect("/admin/writings");
}

export default async function WritingsAdmin() {
  const items = await getAllMdx("writings", true);

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <form action={createWriting} className="rounded-2xl border border-violet-400/20 bg-zinc-950 p-6">
        <h1 className="text-2xl font-black">Create Writing MDX</h1>
        <p className="mt-2 text-sm text-zinc-400">Writes to <code>content/writings/[slug].mdx</code>.</p>
        <input name="title" placeholder="Title" required className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="slug" placeholder="optional-slug" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <input name="excerpt" placeholder="Excerpt" className="mt-4 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <textarea name="content" placeholder="MDX writing content" className="mt-4 min-h-48 w-full rounded-xl border border-zinc-700 bg-black px-4 py-3" />
        <button className="mt-4 rounded-xl bg-violet-300 px-5 py-3 font-bold text-black">Save writing</button>
      </form>

      <div>
        <h2 className="text-2xl font-bold">Writings</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.slug} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <b>{item.frontmatter.title}</b>
                  <p className="text-sm text-zinc-500">content/writings/{item.slug}.mdx</p>
                </div>
                <Link href={`/writings/${item.slug}`} className="text-sm text-violet-300">View</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
