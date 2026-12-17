import { PageSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="tone-fixed bg-ink-900 pb-10">
      <PageSkeleton />
    </div>
  );
}
