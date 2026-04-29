import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getMdxBySlug } from "@/lib/content";

export async function generateStaticParams() {
  const posts = await getAllMdx("blogs");
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getMdxBySlug("blogs", slug);
  if (!post || post.frontmatter.status !== "published") notFound();

  return (
    <SiteShell routeKey="blogs">
      <article className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <Eyebrow className="text-[#79d6a1]">Production note</Eyebrow>
        <h1 className="mt-4 max-w-5xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{post.frontmatter.title}</h1>
        <p className="mt-6 max-w-3xl text-pretty text-xl leading-9 text-slate-100/80">{post.frontmatter.excerpt}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Badge className="bg-[#79d6a1]/10 text-[#baf6cf]">{post.frontmatter.publishedAt}</Badge>
          {(post.frontmatter.tags || []).map((tag) => <Badge key={tag}>{tag}</Badge>)}
        </div>

        <Card className="mt-12 overflow-hidden p-0">
          <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone="earth" label="Demo article image" className="min-h-[420px] border-b border-white/10" />
          <div className="border-b border-white/10 bg-white/[0.03] p-6">
            <p className="max-w-3xl text-3xl font-black tracking-tight text-white">{post.frontmatter.summary || "Systems thinking for sharper production workflows."}</p>
          </div>
          <div className="mdx p-6 md:p-10">
            <MDXRemote source={post.content} />
          </div>
        </Card>
      </article>
    </SiteShell>
  );
}
