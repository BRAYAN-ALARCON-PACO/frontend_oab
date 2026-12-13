import {
  BookOpenIcon,
  GraduationCapIcon,
  SproutIcon,
  WrenchIcon,
} from "lucide-react";

import { Reveal, RevealItem, RevealStagger } from "@/components/ui/motion/reveal";
import { SpotlightCard } from "@/components/ui/motion/spotlight-card";
import { TiltCard } from "@/components/ui/motion/tilt-card";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

const icons = {
  sprout: SproutIcon,
  book: BookOpenIcon,
  graduation: GraduationCapIcon,
  wrench: WrenchIcon,
} as const;

export function LevelsSection() {
  return (
    <section id="niveles" aria-labelledby="niveles-titulo" className="bg-card py-20 sm:py-24">
      <div className="page-wrap">
        <Reveal>
          <SectionHeading
            titleId="niveles-titulo"
            eyebrow={site.levels.eyebrow}
            title={site.levels.title}
            description={site.levels.description}
          />
        </Reveal>

        <div className="mt-6 flex justify-center gap-3">
          {site.levels.shifts.map((shift) => (
            <span
              key={shift}
              className="rounded-full bg-marino-950 px-3 py-1 text-xs font-semibold text-celeste-300"
            >
              {shift}
            </span>
          ))}
        </div>

        <RevealStagger className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {site.levels.items.map((level) => {
            const Icon = icons[level.icon];
            return (
              <RevealItem key={level.id}>
                <TiltCard>
                  <SpotlightCard className="glass-card h-full bg-fondo/80 p-6">
                    <span className="grid size-12 place-items-center rounded-2xl bg-card text-marino-800 shadow-sm dark:bg-marino-900 dark:text-celeste-200">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="font-display mt-4 text-xl font-bold text-marino-950 dark:text-foreground">
                      {level.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-marino-800/80 dark:text-muted-foreground">
                      {level.description}
                    </p>
                  </SpotlightCard>
                </TiltCard>
              </RevealItem>
            );
          })}
        </RevealStagger>
      </div>
    </section>
  );
}
