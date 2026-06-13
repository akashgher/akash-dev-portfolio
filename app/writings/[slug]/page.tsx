import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { SiteShell } from "@/components/site-shell";
import { DemoImage } from "@/components/media";
import { Badge, Card, Eyebrow } from "@/components/ui";
import { CodeBlock } from "@/components/code-block";
import { getAllMdx, getMdxBySlug, getSiteConfig } from "@/lib/content";
import { TableOfContents } from "@/components/table-of-contents";
import { extractTocItems } from "@/lib/toc";
import { readingTime, formatDate, parseMarkdownTables } from "@/lib/utils";
import { ArticleActions } from "@/components/article-actions";
import { Clock } from "lucide-react";
import { RecommendedArticles } from "@/components/recommended-articles";
import { AuthorBadge } from "@/components/author-badge";

export async function generateStaticParams() {
  const writings = await getAllMdx("writings");
  return writings.map((post) => ({ slug: post.slug }));
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

const mdxComponents = {
  h2: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h2 id={id}>{children}</h2>;
  },
  h3: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h3 id={id}>{children}</h3>;
  },
  h4: ({ children }: { children?: React.ReactNode }) => {
    const id = slugify(typeof children === "string" ? children : "");
    return <h4 id={id}>{children}</h4>;
  },
  pre: ({ children }: { children?: React.ReactNode }) => {
    const codeElement = (children as any)?.props;
    return (
      <CodeBlock className={codeElement?.className}>
        {codeElement?.children}
      </CodeBlock>
    );
  },
};

export default async function WritingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, siteConfig] = await Promise.all([
    getMdxBySlug("writings", slug),
    getSiteConfig(),
  ]);
  if (!post || post.frontmatter.status !== "published") notFound();
  const tocItems = siteConfig.showToc ? extractTocItems(post.content) : [];
  const time = readingTime(post.content);

  return (
    <SiteShell routeKey="writings">
      <article className="site-container px-6 pt-10 pb-20 md:pb-24">
        <Link
          href="/writings"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-[color:var(--shell-accent-soft)] hover:bg-[color:var(--shell-accent-bg)] hover:text-[color:var(--shell-accent)] mb-8 no-print"
        >
          <ArrowLeft size={14} />
          All Writings
        </Link>
        <Eyebrow className="text-[#ffd08a]">Writing</Eyebrow>
        <h1 className="mt-4 text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{post.frontmatter.title}</h1>
        <p className="mt-6 max-w-3xl text-pretty text-xl leading-9 text-slate-100/80">{post.frontmatter.excerpt}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-white/[0.04] text-slate-300">{formatDate(post.frontmatter.publishedAt || "")}</Badge>
            <AuthorBadge />
            <Badge className="flex items-center gap-1.5 bg-white/[0.04] text-slate-400">
              <Clock size={12} />
              {time} min read
            </Badge>
            {(post.frontmatter.tags || []).map((tag) => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                <Badge className="bg-white/[0.04] text-slate-400 hover:text-white hover:bg-paper transition-all cursor-pointer uppercase tracking-wider text-[10px]">
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
          <ArticleActions 
            title={post.frontmatter.title} 
            slug={slug}
            type="writings"
            summary={post.frontmatter.summary || post.frontmatter.excerpt}
          />
        </div>

        <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone="paper" label="Essay visual" className="mt-12 min-h-80 rounded-[2rem] border border-white/10 shadow-glow" />

        <div className="mt-6">
          <Card className="mdx p-6 md:p-10">
            <MDXRemote source={parseMarkdownTables(post.content)} components={mdxComponents} />
          </Card>
        </div>
        <TableOfContents items={tocItems} />
        <RecommendedArticles collection="writings" currentSlug={slug} accentColor="[#ffd08a]" />
      </article>
    </SiteShell>
  );
}
