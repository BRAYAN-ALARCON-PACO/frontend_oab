import { CtaPortalButton } from "@/features/landing/components/cta-button";
import { Reveal } from "@/components/ui/motion/reveal";
import { site } from "@/config/site";

export function CtaSection() {
  return (
    <section aria-labelledby="cta-titulo" className="bg-marino-950 py-16 sm:py-20">
      <div className="page-wrap">
        <Reveal>
          <div className="rounded-[2rem] bg-gradient-to-br from-marino-800 to-marino-950 px-6 py-12 text-center ring-1 ring-white/10 sm:px-12">
            <h2
              id="cta-titulo"
              className="font-display text-3xl font-bold text-balance text-white sm:text-4xl"
            >
              {site.cta.title}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/75">{site.cta.body}</p>
            <CtaPortalButton />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
