import { ArticleCardSkeleton } from "@/components/ui/skeleton";

export default function WritingsLoading() {
  return (
    <div className="min-h-screen bg-[#140f1d]">
      {/* Mock Header skeleton */}
      <div className="w-full h-16 border-b border-white/5 bg-black/10 px-6 flex items-center justify-between">
        <div className="h-8 w-8 bg-white/5 rounded-xl animate-pulse" />
        <div className="h-8 w-96 bg-white/5 rounded-full animate-pulse hidden md:block" />
        <div className="h-8 w-24 bg-white/5 rounded-full animate-pulse" />
      </div>
      
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="max-w-4xl relative mb-12 space-y-4">
          <div className="h-4 w-24 bg-white/5 rounded-full animate-pulse" />
          <div className="h-12 w-64 md:w-96 bg-white/5 rounded-md animate-pulse" />
          <div className="h-6 w-full bg-white/5 rounded-md animate-pulse max-w-2xl" />
        </div>
        
        {/* Shimmering filters bar */}
        <div className="h-10 w-full bg-white/5 rounded-full animate-pulse mb-12 max-w-lg" />
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
