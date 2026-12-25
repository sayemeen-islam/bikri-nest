import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-busy="true">
      <Skeleton className="mb-4 h-10 w-64 rounded-2xl" />
      <Skeleton className="mb-6 h-5 w-96 max-w-full rounded-full" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-3xl" />)}
      </div>
    </div>
  );
}
