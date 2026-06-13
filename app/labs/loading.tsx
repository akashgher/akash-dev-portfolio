import { Skeleton } from "@/components/ui/skeleton";

export default function LabsLoading() {
  return (
    <div className="min-h-screen bg-[#140f1d] overflow-hidden">
      {/* Mock Header skeleton */}
      <div className="w-full h-16 border-b border-white/5 bg-black/10 px-6 flex items-center justify-between">
        <div className="h-8 w-8 bg-white/5 rounded-xl animate-pulse" />
        <div className="h-8 w-96 bg-white/5 rounded-full animate-pulse hidden md:block" />
        <div className="h-8 w-24 bg-white/5 rounded-full animate-pulse" />
      </div>
      
      {/* UI Mode Selector Shimmer */}
      <div className="w-full flex justify-end px-6 pt-6 pb-2 z-10 relative">
        <div className="h-9 w-60 bg-white/5 rounded-full animate-pulse" />
      </div>

      <section className="mx-auto max-w-7xl px-4 py-8 md:py-16 flex flex-col items-center">
        {/* Title Section */}
        <div className="text-center max-w-3xl mb-12 space-y-4 flex flex-col items-center">
          <div className="h-14 w-96 bg-white/5 rounded-md animate-pulse" />
          <div className="h-6 w-full bg-white/5 rounded-md animate-pulse max-w-lg" />
        </div>

        {/* Carousel Slider Mock Skeletons */}
        <div className="w-full flex gap-6 overflow-hidden py-12 px-6 justify-center">
          {Array.from({ length: 3 }).map((_, i) => (
            <div 
              key={i} 
              className="flex-none w-[310px] md:w-[350px] h-[520px] rounded-[2.25rem] bg-white/[0.02] border border-white/10 p-6 flex flex-col justify-between animate-pulse"
            >
              <div className="relative h-[250px] w-full bg-white/5 rounded-[1.5rem]" />
              <div className="flex-1 pt-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="h-4 w-20 bg-white/5 rounded-full" />
                  <div className="h-7 w-3/4 bg-white/5 rounded-md" />
                  <div className="h-16 w-full bg-white/5 rounded-md" />
                </div>
                <div className="h-5 w-24 bg-white/5 rounded-full pt-4 border-t border-white/5" />
              </div>
            </div>
          ))}
        </div>

        {/* Slider Navigation Controls Shimmer */}
        <div className="flex gap-4 mt-6 items-center">
          <div className="h-12 w-12 rounded-full bg-white/5 animate-pulse" />
          <div className="h-12 w-12 rounded-full bg-white/5 animate-pulse" />
        </div>

        {/* Bottom Category Pills Shimmer */}
        <div className="mt-12 flex flex-wrap justify-center gap-2.5 max-w-xl">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-9 w-28 bg-white/5 rounded-full animate-pulse" />
          ))}
        </div>
      </section>
    </div>
  );
}
