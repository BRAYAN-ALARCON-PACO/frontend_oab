"use client";

import {
  BellIcon,
  CalendarDaysIcon,
  ClipboardListIcon,
  CompassIcon,
  FileTextIcon,
  MegaphoneIcon,
  NotebookPenIcon,
  type LucideIcon,
} from "lucide-react";

import { Marquee } from "@/components/ui/motion/marquee";
import { site } from "@/config/site";

const iconMap: Record<string, LucideIcon> = {
  notebook: NotebookPenIcon,
  clipboard: ClipboardListIcon,
  bell: BellIcon,
  calendar: CalendarDaysIcon,
  file: FileTextIcon,
  megaphone: MegaphoneIcon,
  compass: CompassIcon,
};

export function MarqueeSection() {
  return (
    <section
      aria-label="Módulos del portal académico"
      className="relative overflow-hidden border-y border-marino-950/8 bg-gradient-to-b from-card to-fondo py-8 dark:border-white/10"
    >
      <div className="pointer-events-none absolute inset-0 grid-fade opacity-30" aria-hidden />
      <Marquee label="Módulos del sistema académico" className="relative py-1">
        {site.modules.map((modulo) => {
          const Icon = iconMap[modulo.icon] ?? NotebookPenIcon;
          return (
            <div
              key={modulo.id}
              className="glow-border flex min-w-[15rem] items-center gap-3 rounded-2xl bg-card/90 px-4 py-3 shadow-[var(--shadow-card)] backdrop-blur-sm transition-transform hover:-translate-y-0.5"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-marino-950 text-celeste-300">
                <Icon className="size-4" aria-hidden />
              </span>
              <span>
                <span className="block font-display text-sm font-bold text-marino-950 dark:text-foreground">
                  {modulo.label}
                </span>
                <span className="block text-xs text-marino-800/75 dark:text-muted-foreground">
                  {modulo.hint}
                </span>
              </span>
            </div>
          );
        })}
      </Marquee>
    </section>
  );
}