import { StoreCardSkeleton } from "@/components/ui/skeleton";

export default function StoreLoading() {
  return (
    <div className="min-h-screen bg-[#140f1d]">
      {/* Mock Header skeleton */}
      <div className="w-full h-16 border-b border-white/5 bg-black/10 px-6 flex items-center justify-between">
        <div className="h-8 w-8 bg-white/5 rounded-xl animate-pulse" />
        <div className="h-8 w-96 bg-white/5 rounded-full animate-pulse hidden md:block" />
        <div className="h-8 w-24 bg-white/5 rounded-full animate-pulse" />
      </div>
      
      <section className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        {/* Banner split skeleton */}
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end mb-14">
          <div className="space-y-4">
            <div className="h-4 w-24 bg-white/5 rounded-full animate-pulse" />
            <div className="h-16 w-full bg-white/5 rounded-md animate-pulse" />
            <div className="h-6 w-full bg-white/5 rounded-md animate-pulse max-w-md" />
          </div>
          <div className="h-32 w-full bg-white/[0.02] border border-white/10 rounded-[1.75rem] animate-pulse" />
        </div>
        
        {/* Shimmering categories bar */}
        <div className="h-10 w-full bg-white/5 rounded-full animate-pulse mb-12 max-w-md" />
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <StoreCardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
