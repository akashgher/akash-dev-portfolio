"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { BookOpen, ArrowUpRight } from "lucide-react";
import { TopicBar } from "./topic-bar";
import { Card, Badge } from "./ui";
import { DemoImage } from "./media";
import type { MdxEntry, SiteConfig } from "@/lib/content";
import { formatDate, isSlowNetwork } from "@/lib/utils";
import { LazyCard } from "@/components/ui/lazy-card";
import { ArticleCardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";

interface ArticleListClientProps {
  posts: MdxEntry[];
  siteConfig?: SiteConfig;
  tone?: "earth" | "paper" | "cosmos" | "neon" | "default" | "custom";
  accentColor?: string;
  accentText?: string;
  icon?: React.ReactNode;
  route?: "blogs" | "writings" | "casestudies";
}

const PAGE_SIZE = 6;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [isChangingPage, setIsChangingPage] = useState(false);

  const topics = useMemo(() => {
    const tags = new Set<string>();
    posts.forEach(post => {
      post.frontmatter.tags?.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [posts]);

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
    }
  }, [activeTopic]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (isSlowNetwork()) {
      setIsChangingPage(true);
      const timer = setTimeout(() => setIsChangingPage(false), 350);
      // Scroll smoothly to top of grid
      const element = document.getElementById("blogs-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return () => clearTimeout(timer);
    } else {
      setIsChangingPage(false);
      const element = document.getElementById("blogs-grid-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const filteredPosts = useMemo(() => {
    if (activeTopic === "All") return posts;
    return posts.filter(post => 
      post.frontmatter.tags?.includes(activeTopic)
    );
  }, [posts, activeTopic]);

  const [featured, ...rest] = filteredPosts;

  const totalPages = Math.ceil(rest.length / PAGE_SIZE);
  const paginatedRest = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return rest.slice(start, start + PAGE_SIZE);
  }, [rest, currentPage]);

  const resolvedAccent = accentColor.startsWith("[") ? accentColor : `text-${accentColor}`;

  return (
    <div id="blogs-grid-section" className="space-y-12">
      <TopicBar 
        topics={topics} 
        activeTopic={activeTopic} 
        onTopicChange={setActiveTopic} 
        className="mb-8"
      />

      {/* Featured post (only displayed on page 1) */}
      {featured && currentPage === 1 && (
        isChangingPage ? (
          <Card className="overflow-hidden p-0 border border-white/10 bg-white/[0.02] backdrop-blur-md min-h-[420px] select-none pointer-events-none">
            <div className="grid gap-0 lg:grid-cols-[1.1fr_.9fr]">
              <Skeleton className="min-h-[420px] border-b border-white/10 lg:border-b-0 lg:border-r rounded-none" />
              <div className="p-8 space-y-4">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-10 w-5/6" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </Card>
        ) : (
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
        )
      )}

      {/* Grid of posts */}
      {filteredPosts.length === 0 ? (
        <div className="py-20 text-center rounded-[2rem] border border-dashed border-white/10 bg-white/[0.02]">
           <p className="text-slate-400">No items found for this topic.</p>
        </div>
      ) : (
        (paginatedRest.length > 0 || isChangingPage) && (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {isChangingPage ? (
              Array.from({ length: Math.min(PAGE_SIZE, rest.length || 3) }).map((_, idx) => (
                <ArticleCardSkeleton key={`skeleton-${idx}`} />
              ))
            ) : (
              paginatedRest.map((post) => {
                const glassMask = {
                  maskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 18%)'
                };
                return (
                  <LazyCard key={post.slug} skeleton={<ArticleCardSkeleton />}>
                    <div className="relative group h-full">
                      <Link href={`/${route}/${post.slug}`} className="absolute inset-0 z-10" aria-label={post.frontmatter.title} />
                      <Card className="relative h-full min-h-[440px] overflow-hidden p-0 border border-white/10 bg-black transition-all duration-300 hover:border-[color:var(--shell-accent-soft)] hover:shadow-glow">
                        {/* Full-bleed cover image */}
                        <div className="absolute inset-0 z-0">
                          <DemoImage src={post.frontmatter.coverImage} alt={post.frontmatter.title} tone={tone} className="h-full w-full !rounded-none" />
                        </div>
                        
                        {/* Frosted glass overlay — bottom 42% text area */}
                        <div
                          className="absolute bottom-0 left-0 right-0 h-[42%] backdrop-blur-2xl bg-black/30 z-[2]"
                          style={glassMask}
                        />
                        {/* Extra bottom gradient for text readability */}
                        <div className="absolute bottom-0 left-0 right-0 h-[35%] bg-gradient-to-t from-black/55 to-transparent z-[3]" />

                        {/* Content pinned to bottom */}
                        <div className="relative h-full flex flex-col justify-end p-6 z-10 min-h-[440px]">
                          <div className="flex items-center justify-between gap-4">
                            <Badge className="bg-white/[0.12] border-white/[0.15] text-[10px] font-semibold text-white/80 backdrop-blur-md">{formatDate(post.frontmatter.publishedAt || "")}</Badge>
                            {icon ? <div key={`icon-${post.slug}`}>{icon}</div> : <ArrowUpRight className="text-slate-400 group-hover:text-[color:var(--shell-accent)] transition-colors" />}
                          </div>
                          <h2 className="mt-3 text-2xl font-black tracking-tight text-white group-hover:text-[color:var(--shell-accent)] transition-colors drop-shadow-lg line-clamp-2">{post.frontmatter.title}</h2>
                          <p className="mt-2 text-pretty text-sm leading-6 text-slate-200/80 drop-shadow-md line-clamp-3">{post.frontmatter.excerpt}</p>
                        </div>
                      </Card>
                    </div>
                  </LazyCard>
                );
              })
            )}
          </div>
        )
      )}

      <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={handlePageChange} 
      />
    </div>
  );
}
