import { CompassIcon, EyeIcon, HeartHandshakeIcon } from "lucide-react";

import { Reveal, RevealItem, RevealStagger } from "@/components/ui/motion/reveal";
import { SpotlightCard } from "@/components/ui/motion/spotlight-card";
import { TiltCard } from "@/components/ui/motion/tilt-card";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

const pillars = [
  { key: "mission" as const, icon: CompassIcon, data: site.about.mission },
  { key: "vision" as const, icon: EyeIcon, data: site.about.vision },
];

export function AboutSection() {
  return (
    <section id="nosotros" aria-labelledby="nosotros-titulo" className="bg-fondo py-20 sm:py-24">
      <div className="page-wrap">
        <Reveal>
          <SectionHeading
            titleId="nosotros-titulo"
            eyebrow={site.about.eyebrow}
            title={site.about.title}
            description={site.about.intro}
          />
        </Reveal>

        <p className="mx-auto mt-4 max-w-2xl text-center text-xs text-marino-800/70 dark:text-slate-300">
          {site.about.provisionalNote}
        </p>

        <RevealStagger className="mt-12 grid gap-5 md:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <RevealItem key={pillar.key}>
                <TiltCard>
                  <SpotlightCard className="glass-card h-full p-6">
                    <span className="grid size-11 place-items-center rounded-2xl bg-marino-950 text-celeste-300">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 className="font-display mt-4 text-xl font-bold text-marino-950 dark:text-foreground">
                      {pillar.data.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-marino-800/80 dark:text-muted-foreground">
                      {pillar.data.body}
                    </p>
                  </SpotlightCard>
                </TiltCard>
              </RevealItem>
            );
          })}
        </RevealStagger>

        <RevealStagger className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {site.about.values.map((value) => (
            <RevealItem key={value.title}>
              <article className="glass-panel h-full p-5">
                <HeartHandshakeIcon className="size-5 text-celeste-500" aria-hidden />
                <h3 className="font-display mt-3 text-base font-bold text-marino-950 dark:text-foreground">
                  {value.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-marino-800/80 dark:text-muted-foreground">
                  {value.body}
                </p>
              </article>
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
