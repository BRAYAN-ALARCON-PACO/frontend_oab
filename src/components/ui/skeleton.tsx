import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-marino-950/8 dark:bg-celeste-400/12",
        className,
      )}
      aria-hidden
    />
  );
}