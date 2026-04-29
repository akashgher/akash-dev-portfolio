import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { getAllMdx, getMdxBySlug } from "@/lib/content";

export async function generateStaticParams() {
  const writings = await getAllMdx("writings");
  return writings.map((post) => ({ slug: post.slug }));
}

export default async function WritingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getMdxBySlug("writings", slug);
  if (!post || post.frontmatter.status !== "published") notFound();

  return (
    <SiteShell routeKey="writings">
      <article className="mx-auto max-w-4xl px-6 py-20 md:py-24">
        <Eyebrow className="text-[#ffd08a]">Writing</Eyebrow>
        <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{post.frontmatter.title}</h1>
        <p className="mt-6 max-w-3xl text-pretty text-xl leading-9 text-slate-100/80">{post.frontmatter.excerpt}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Badge>{post.frontmatter.publishedAt}</Badge>
          {(post.frontmatter.tags || []).map((tag) => <Badge key={tag}>{tag}</Badge>)}
        </div>
        <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone="paper" label="Essay visual" className="mt-12 min-h-80 rounded-[2rem] border border-white/10 shadow-glow" />
        <Card className="mdx mt-6 p-6 md:p-10">
          <MDXRemote source={post.content} />
        </Card>
      </article>
    </SiteShell>
  );
}
