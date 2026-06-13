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
  const posts = await getAllMdx("blogs");
  return posts.map((post) => ({ slug: post.slug }));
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
    // next-mdx-remote wraps code in pre > code
    // We want to extract the props from the code element
    const codeElement = (children as any)?.props;
    return (
      <CodeBlock className={codeElement?.className}>
        {codeElement?.children}
      </CodeBlock>
    );
  },
};

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, siteConfig] = await Promise.all([
    getMdxBySlug("blogs", slug),
    getSiteConfig(),
  ]);
  if (!post || post.frontmatter.status !== "published") notFound();
  const tocItems = siteConfig.showToc ? extractTocItems(post.content) : [];
  const time = readingTime(post.content);

  return (
    <SiteShell routeKey="blogs">
      <article className="site-container px-6 pt-10 pb-20 md:pb-24">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-slate-300 backdrop-blur transition hover:border-[color:var(--shell-accent-soft)] hover:bg-[color:var(--shell-accent-bg)] hover:text-[color:var(--shell-accent)] mb-8 no-print"
        >
          <ArrowLeft size={14} />
          All Blogs
        </Link>
        <Eyebrow className="text-[color:var(--shell-accent)]">Production note</Eyebrow>
        <h1 className="mt-4 max-w-5xl text-balance text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">{post.frontmatter.title}</h1>
        <p className="mt-6 max-w-3xl text-pretty text-xl leading-9 text-slate-100/80">{post.frontmatter.excerpt}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-[color:var(--shell-accent-bg)] text-[color:var(--shell-accent)]">{formatDate(post.frontmatter.publishedAt || "")}</Badge>
            <AuthorBadge />
            <Badge className="flex items-center gap-1.5 bg-white/[0.04] text-slate-400">
              <Clock size={12} />
              {time} min read
            </Badge>
            {(post.frontmatter.tags || []).map((tag) => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                <Badge className="bg-white/[0.04] text-slate-400 hover:text-white hover:bg-[color:var(--shell-accent)] transition-all cursor-pointer uppercase tracking-wider text-[10px]">
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
          <ArticleActions 
            title={post.frontmatter.title} 
            slug={slug}
            type="blogs"
            summary={post.frontmatter.summary || post.frontmatter.excerpt}
          />
        </div>

        <div className="mt-12">
          <Card className="overflow-hidden p-0">
            <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} priority tone="earth" label="Demo article image" className="min-h-[420px] border-b border-white/10" />
            <div className="border-b border-white/10 bg-white/[0.03] p-6">
              <p className="max-w-3xl text-3xl font-black tracking-tight text-white">{post.frontmatter.summary || "Systems thinking for sharper production workflows."}</p>
            </div>
            <div className="mdx p-6 md:p-10">
              <MDXRemote source={parseMarkdownTables(post.content)} components={mdxComponents} />
            </div>
          </Card>
        </div>
        <TableOfContents items={tocItems} />
        <RecommendedArticles collection="blogs" currentSlug={slug} accentColor="[#79d6a1]" />
      </article>
    </SiteShell>
  );
}
