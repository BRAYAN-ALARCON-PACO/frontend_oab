import { CheckIcon } from "lucide-react";

import { Reveal } from "@/components/ui/motion/reveal";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

export function VocacionalSection() {
  return (
    <section
      id="vocacional"
      aria-labelledby="vocacional-titulo"
      className="relative overflow-hidden bg-marino-950 py-20 text-white sm:py-24"
    >
      <div className="hero-dots pointer-events-none absolute inset-0 opacity-40" />
      <div className="page-wrap relative grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <SectionHeading
            titleId="vocacional-titulo"
            eyebrow={site.vocacional.eyebrow}
            title={site.vocacional.title}
            description={site.vocacional.body}
            align="left"
            tone="dark"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="space-y-3 rounded-[1.75rem] bg-white/6 p-6 ring-1 ring-white/12">
            {site.vocacional.points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-white/85">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-celeste-400 text-marino-950">
                  <CheckIcon className="size-3.5" aria-hidden />
                </span>
                {point}
              </li>
            ))}
            <li className="pt-2 text-xs text-celeste-300">{site.vocacional.disclaimer}</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
