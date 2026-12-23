import { cn } from "@/lib/utils";

export function DocenteFeedCard({
  title,
  subtitle,
  fecha,
  chips,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  fecha?: string;
  chips?: { label: string; variant?: "default" | "warn" | "ok" }[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "glass-card glow-border rounded-2xl border border-border/60 p-4 transition-shadow hover:shadow-md",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold leading-snug">{title}</h3>
          {subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {fecha ? (
          <time className="shrink-0 text-xs text-muted-foreground">{fecha}</time>
        ) : null}
      </div>
      {chips?.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span
              key={c.label}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide",
                c.variant === "warn" &&
                  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                c.variant === "ok" &&
                  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                (!c.variant || c.variant === "default") &&
                  "bg-muted text-muted-foreground",
              )}
            >
              {c.label}
            </span>
          ))}
        </div>
      ) : null}
      {children ? <div className="mt-3 text-sm">{children}</div> : null}
    </article>
  );
}