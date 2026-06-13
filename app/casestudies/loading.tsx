import { ProjectCardSkeleton, ArticleCardSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function CaseStudiesLoading() {
  return (
    <div className="min-h-screen bg-[#140f1d]">
      {/* Mock Header skeleton */}
      <div className="w-full h-16 border-b border-white/5 bg-black/10 px-6 flex items-center justify-between">
        <div className="h-8 w-8 bg-white/5 rounded-xl animate-pulse" />
        <div className="h-8 w-96 bg-white/5 rounded-full animate-pulse hidden md:block" />
        <div className="h-8 w-24 bg-white/5 rounded-full animate-pulse" />
      </div>
      
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        {/* Header Area */}
        <div className="max-w-4xl relative mb-14 space-y-4">
          <div className="h-4 w-24 bg-white/5 rounded-full animate-pulse" />
          <div className="h-14 w-full bg-white/5 rounded-md animate-pulse" />
          <div className="h-6 w-full bg-white/5 rounded-md animate-pulse max-w-xl" />
        </div>
        
        {/* ROW 1: Featured Cinematic Hero Skeleton */}
        <div className="mb-6 h-[480px] w-full bg-white/[0.02] border border-white/10 rounded-[1.75rem] overflow-hidden flex flex-col lg:flex-row animate-pulse">
          <div className="w-full lg:w-[58%] h-64 lg:h-full bg-white/5 border-b lg:border-b-0 lg:border-r border-white/10" />
          <div className="flex-1 p-10 flex flex-col justify-center space-y-4">
            <div className="h-4 w-20 bg-white/5 rounded-full" />
            <div className="h-10 w-3/4 bg-white/5 rounded-md" />
            <div className="h-20 w-full bg-white/5 rounded-md" />
            <div className="flex gap-2">
              <div className="h-5 w-16 bg-white/5 rounded-full" />
              <div className="h-5 w-16 bg-white/5 rounded-full" />
            </div>
          </div>
        </div>

        {/* ROW 2: Asymmetric 2/3 and 1/3 row skeletons */}
        <div className="mb-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <ProjectCardSkeleton />
          <ProjectCardSkeleton />
        </div>

        {/* ROW 3: Cinematic split loading */}
        <div className="mb-6 h-[420px] w-full bg-white/[0.02] border border-white/10 rounded-[1.75rem] overflow-hidden flex flex-col lg:flex-row animate-pulse">
          <div className="flex-1 p-10 flex flex-col justify-center space-y-4">
            <div className="h-4 w-20 bg-white/5 rounded-full" />
            <div className="h-10 w-3/4 bg-white/5 rounded-md" />
            <div className="h-20 w-full bg-white/5 rounded-md" />
          </div>
          <div className="w-full lg:w-[58%] h-64 lg:h-full bg-white/5 border-t lg:border-t-0 lg:border-l border-white/10" />
        </div>

        {/* ROW 4: 3-Column Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
