import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/ui/motion/reveal";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

export function FaqSection() {
  return (
    <section id="preguntas" aria-labelledby="faq-titulo" className="bg-card py-20 sm:py-24">
      <div className="page-wrap max-w-3xl">
        <Reveal>
          <SectionHeading
            titleId="faq-titulo"
            eyebrow={site.faq.eyebrow}
            title={site.faq.title}
          />
        </Reveal>

        <Reveal delay={0.05}>
          <Accordion type="single" collapsible className="mt-10 rounded-3xl bg-fondo px-5">
            {site.faq.items.map((item) => (
              <AccordionItem key={item.id} value={item.id}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
