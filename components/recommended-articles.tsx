import Link from "next/link";
import { getAllMdx, type MdxCollection } from "@/lib/content";
import { Card, Badge, Eyebrow } from "./ui";
import { DemoImage } from "./media";
import { ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export async function RecommendedArticles({ 
  collection, 
  currentSlug,
  accentColor = "electric"
}: { 
  collection: MdxCollection; 
  currentSlug: string;
  accentColor?: string;
}) {
  const allArticles = await getAllMdx(collection);
  
  // Filter out the current article and take the first 3
  const recommendations = allArticles
    .filter(a => a.slug !== currentSlug)
    .slice(0, 3);

  if (recommendations.length === 0) return null;

  const collectionLabels: Record<MdxCollection, string> = {
    blogs: "More Blogs",
    writings: "More Writings",
    casestudies: "More Case Studies"
  };

  const pathPrefix: Record<MdxCollection, string> = {
    blogs: "/blogs/",
    writings: "/writings/",
    casestudies: "/casestudies/"
  };

  return (
    <section className="mt-24 border-t border-white/10 pt-16 no-print">
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <Eyebrow className={`text-${accentColor}`}>{collectionLabels[collection]}</Eyebrow>
          <h2 className="text-3xl font-black text-white tracking-tight">You might also like</h2>
        </div>
        <Link 
          href={`/${collection}`} 
          className="group flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
        >
          View all <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((post) => (
          <Link 
            key={post.slug} 
            href={`${pathPrefix[collection]}${post.slug}`}
            className="group block"
          >
            <Card className="h-full overflow-hidden p-0 transition-all duration-300 group-hover:-translate-y-2 group-hover:border-white/20 group-hover:shadow-glow">
              <div className="aspect-video relative overflow-hidden">
                <DemoImage 
                  src={post.frontmatter.coverImage} 
                  alt={post.frontmatter.title} 
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge className="bg-white/5 text-[10px] text-slate-400 uppercase tracking-wider">{formatDate(post.frontmatter.publishedAt || "")}</Badge>
                </div>
                <h3 className="text-lg font-bold text-white line-clamp-2 leading-tight group-hover:text-electric transition-colors">
                  {post.frontmatter.title}
                </h3>
                <p className="mt-3 text-sm text-slate-400 line-clamp-2 leading-relaxed">
                  {post.frontmatter.excerpt || post.frontmatter.summary}
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
