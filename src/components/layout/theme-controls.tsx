"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { cn } from "@/lib/utils";

type ThemeControlsProps = {
  /** @deprecated use size */
  compact?: boolean;
  size?: "hero" | "panel";
};

export function ThemeControls({ compact, size }: ThemeControlsProps) {
  const resolvedSize = size ?? (compact ? "panel" : "hero");
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const panelBtn =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-marino-900 shadow-sm hover:bg-secondary dark:border-celeste-400/25 dark:bg-[#0a1020] dark:text-sky-100 dark:hover:border-celeste-400/45 dark:hover:bg-[#101828] focus-visible:ring-2 focus-visible:ring-celeste-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  if (!mounted) {
    return (
      <span
        className={cn(
          resolvedSize === "panel" ? panelBtn : "inline-flex size-11 shrink-0",
        )}
        aria-hidden
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <AnimatedThemeToggler
      variant="circle"
      duration={520}
      theme={isDark ? "dark" : "light"}
      onThemeChange={(next) => setTheme(next)}
      title={isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full border transition-all outline-none",
        resolvedSize === "panel"
          ? panelBtn
          : isDark
            ? "border-amber-200/45 bg-black/45 text-amber-100 shadow-[0_0_22px_-4px_rgba(251,191,36,0.5)] backdrop-blur-md hover:border-amber-200/60 hover:bg-black/55 hover:text-white focus-visible:ring-2 focus-visible:ring-celeste-400 focus-visible:ring-offset-2 focus-visible:ring-offset-marino-950"
            : "border-white/40 bg-white/20 text-white shadow-[0_0_22px_-4px_rgba(255,255,255,0.35)] backdrop-blur-md hover:border-white/55 hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-celeste-400 focus-visible:ring-offset-2 focus-visible:ring-offset-marino-950",
      )}
    />
  );
}