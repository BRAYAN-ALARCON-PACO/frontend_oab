import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  titleId?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  titleId,
}: SectionHeadingProps) {
  const onDark = tone === "dark";

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p
        className={cn(
          "text-xs font-bold tracking-[0.16em] uppercase sm:text-[13px]",
          onDark ? "text-celeste-300" : "text-marino-700 dark:text-sky-300",
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={titleId}
        className={cn(
          "font-display mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl",
          onDark ? "text-white" : "text-marino-950 dark:text-white",
        )}
      >
        <span className={cn("title-underline underline-grow pb-1")}>{title}</span>
      </h2>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed text-pretty",
            onDark ? "text-white/85" : "text-marino-800/80 dark:text-slate-100",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
