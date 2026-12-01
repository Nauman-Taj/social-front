import { Skeleton } from "@/components/shared/Skeleton";

export function PostCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="overflow-hidden rounded-card border border-line bg-card shadow-card"
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-9 w-20 rounded-full" />
      </div>

      <Skeleton className="aspect-[4/3] w-full rounded-none" />

      <div className="flex items-center gap-2 px-4 pt-2">
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="size-9 rounded-full" />
        <Skeleton className="size-9 rounded-full" />
      </div>

      <div className="space-y-2 px-4 pb-4 pt-3">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-3/4" />
      </div>
    </article>
  );
}
