"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BookOpen, ArrowUpRight } from "lucide-react";
import { TopicBar } from "./topic-bar";
import { Card, Badge } from "./ui";
import { DemoImage } from "./media";
import type { MdxEntry, SiteConfig } from "@/lib/content";
import { formatDate } from "@/lib/utils";

interface ArticleListClientProps {
  posts: MdxEntry[];
  siteConfig?: SiteConfig;
  tone?: "earth" | "paper" | "cosmos" | "neon" | "default" | "custom";
  accentColor?: string;
  accentText?: string;
  icon?: React.ReactNode;
  route?: "blogs" | "writings" | "casestudies";
}

export function ArticleListClient({ 
  posts, 
  siteConfig, 
  tone = "default", 
  accentColor = "orbit", 
  accentText = "text-white",
  icon,
  route = "blogs"
}: ArticleListClientProps) {
  const [activeTopic, setActiveTopic] = useState("All");

  const topics = useMemo(() => {
    const tags = new Set<string>();
    posts.forEach(post => {
      post.frontmatter.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeTopic === "All") return posts;
    return posts.filter(post => 
      post.frontmatter.tags?.includes(activeTopic)
    );
  }, [posts, activeTopic]);

  const [featured, ...rest] = filteredPosts;

  const resolvedAccent = accentColor.startsWith("[") ? accentColor : `text-${accentColor}`;

  return (
    <div className="space-y-12">
      <TopicBar 
        topics={topics} 
        activeTopic={activeTopic} 
        onTopicChange={setActiveTopic} 
        className="mb-8"
      />

      {featured ? (
        <div className="relative group">
          <Link href={`/${route}/${featured.slug}`} className="absolute inset-0 z-10" aria-label={featured.frontmatter.title} />
          <Card className="overflow-hidden p-0 border border-white/10 bg-white/[0.02] backdrop-blur-md">
            <div className="grid gap-0 lg:grid-cols-[1.1fr_.9fr]">
              <DemoImage src={featured.frontmatter.coverImage} alt={featured.frontmatter.title} priority tone={tone} className="min-h-[420px] border-b border-white/10 lg:border-b-0 lg:border-r" label="Featured article" />
              <div className="p-8">
                <div className="flex flex-wrap gap-2 relative z-20">
                  <Badge className="bg-white/5 text-slate-400">{formatDate(featured.frontmatter.publishedAt || "")}</Badge>
                  {(featured.frontmatter.tags || []).slice(0, 3).map((tag) => (
                    <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`} className="relative z-30">
                      <Badge className={`hover:bg-${accentColor} hover:text-white transition-all`}>{tag}</Badge>
                    </Link>
                  ))}
                </div>
                <h2 className="mt-6 text-4xl font-black tracking-tight text-white group-hover:text-[color:var(--shell-accent)] transition-colors">{featured.frontmatter.title}</h2>
                <p className="mt-4 text-pretty text-lg leading-8 text-slate-100/80">{featured.frontmatter.excerpt}</p>
                <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold" style={{ color: `var(--shell-accent)` }}>Read article <ArrowUpRight size={16} /></p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="py-20 text-center rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02]">
           <p className="text-slate-400">No items found for this topic.</p>
        </div>
      )}

      {rest.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((post) => (
            <div key={post.slug} className="relative group">
              <Link href={`/${route}/${post.slug}`} className="absolute inset-0 z-10" aria-label={post.frontmatter.title} />
              <Card className="h-full overflow-hidden p-0 border border-white/10 bg-white/[0.02] backdrop-blur-md transition-all hover:border-[color:var(--shell-accent-soft)]">
                <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone={tone} className="aspect-[4/3] border-b border-white/10" />
                <div className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <Badge className="bg-white/5 text-slate-400">{formatDate(post.frontmatter.publishedAt || "")}</Badge>
                    {icon ? <div key={`icon-${post.slug}`}>{icon}</div> : <ArrowUpRight className="text-slate-500 group-hover:text-[color:var(--shell-accent)] transition-colors" />}
                  </div>
                  <h2 className="mt-5 text-2xl font-black tracking-tight text-white group-hover:text-[color:var(--shell-accent)] transition-colors line-clamp-2">{post.frontmatter.title}</h2>
                  <p className="mt-3 text-pretty leading-7 text-slate-100/80 line-clamp-3">{post.frontmatter.excerpt}</p>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
