import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

const toneStyles = {
  green:
    "from-emerald-500/15 to-emerald-500/5 border-emerald-500/25 text-emerald-700 dark:text-emerald-300",
  amber:
    "from-amber-500/15 to-amber-500/5 border-amber-500/25 text-amber-800 dark:text-amber-200",
  violet:
    "from-violet-500/15 to-violet-500/5 border-violet-500/25 text-violet-800 dark:text-violet-200",
  blue: "from-sky-500/15 to-sky-500/5 border-sky-500/25 text-sky-800 dark:text-sky-200",
  cyan: "from-cyan-500/15 to-cyan-500/5 border-cyan-500/25 text-cyan-800 dark:text-cyan-200",
  rose: "from-rose-500/15 to-rose-500/5 border-rose-500/25 text-rose-800 dark:text-rose-200",
} as const;

export function DocenteQuickActionCard({
  href,
  title,
  description,
  icon: Icon,
  tone = "violet",
}: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone?: keyof typeof toneStyles;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-4 rounded-2xl border bg-gradient-to-br p-4 shadow-sm transition hover:shadow-md",
        toneStyles[tone],
      )}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-background/80 shadow-inner">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-xs opacity-80">{description}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  );
}