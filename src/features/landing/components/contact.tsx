import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion/reveal";
import { mapsUrl, site } from "@/config/site";

import { SectionHeading } from "./section-heading";

const rows = [
  { icon: MapPinIcon, label: "Dirección", value: `${site.contact.address}. ${site.contact.addressDetail}` },
  { icon: PhoneIcon, label: "Teléfono", value: site.contact.phone },
  { icon: MailIcon, label: "Correo", value: site.contact.email },
  { icon: ClockIcon, label: "Horario", value: site.contact.hours },
] as const;

export function ContactSection() {
  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className="bg-fondo py-20 sm:py-24">
      <div className="page-wrap grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
        <Reveal>
          <SectionHeading
            titleId="contacto-titulo"
            eyebrow={site.contactSection.eyebrow}
            title={site.contactSection.title}
            description={site.contactSection.description}
            align="left"
          />
          <Button asChild className="mt-6">
            <a
              href={mapsUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.contactSection.mapsLabel}
            </a>
          </Button>
        </Reveal>

        <Reveal delay={0.06}>
          <ul className="glass-card space-y-4 p-6">
            {rows.map((row) => (
              <li key={row.label} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-fondo text-marino-800">
                  <row.icon className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block text-xs font-semibold tracking-wide text-marino-700 uppercase dark:text-sky-200">
                    {row.label}
                  </span>
                  <span className="mt-0.5 block text-sm text-marino-950 dark:text-foreground">
                    {row.value}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
