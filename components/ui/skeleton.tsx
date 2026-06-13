import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-shimmer rounded-md bg-slate-200/5 dark:bg-white/[0.03] overflow-hidden", className)}
      {...props}
    />
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-black min-h-[460px] p-6 justify-end select-none pointer-events-none">
      {/* cover image placeholder */}
      <div className="absolute inset-0 z-0">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      {/* Content overlay */}
      <div className="relative z-10 space-y-4">
        {/* Title */}
        <Skeleton className="h-6 w-3/4" />
        {/* Description lines */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        {/* Badges and buttons row */}
        <div className="flex flex-col gap-3 pt-2">
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-black min-h-[440px] p-6 justify-end select-none pointer-events-none">
      <div className="absolute inset-0 z-0">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <div className="relative z-10 space-y-3">
        <div className="flex justify-between items-center">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </div>
        <Skeleton className="h-7 w-5/6" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </div>
  );
}

export function StoreCardSkeleton() {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-black min-h-[440px] p-6 justify-end select-none pointer-events-none">
      <div className="absolute inset-0 z-0">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      {/* Category label */}
      <div className="absolute top-4 left-4 z-20">
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="relative z-10 space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
          <div className="space-y-1">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-7 w-20" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-white/[0.04] ring-1 ring-white/[0.06] aspect-auto min-h-[220px] select-none pointer-events-none">
      <div className="relative aspect-[16/9] shrink-0">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <div className="flex flex-1 flex-col px-3.5 py-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-5/6" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10 ml-auto" />
        </div>
        <div className="pt-2">
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
    </div>
  );
}

export function LabsGalleryCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.06] select-none pointer-events-none w-full aspect-auto h-full">
      <div className="relative aspect-[16/10] shrink-0">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <div className="flex gap-1 px-3 py-2 overflow-hidden">
        <Skeleton className="h-3.5 w-10 rounded-full" />
        <Skeleton className="h-3.5 w-12 rounded-full" />
      </div>
    </div>
  );
}

export function ResourceGalleryCardSkeleton() {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/[0.06] select-none pointer-events-none w-full">
      <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

