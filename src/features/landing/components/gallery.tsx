import Image from "next/image";

import { Reveal, RevealItem, RevealStagger } from "@/components/ui/motion/reveal";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

export function GallerySection() {
  if (site.gallery.images.length === 0) {
    return null;
  }

  return (
    <section id="galeria" aria-labelledby="galeria-titulo" className="bg-fondo py-20 sm:py-24">
      <div className="page-wrap">
        <Reveal>
          <SectionHeading
            titleId="galeria-titulo"
            eyebrow={site.gallery.eyebrow}
            title={site.gallery.title}
            description={site.gallery.description}
          />
        </Reveal>
        <RevealStagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {site.gallery.images.map((image) => (
            <RevealItem key={image.src}>
              <figure className="overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-card)]">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  className="h-56 w-full object-cover"
                />
              </figure>
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
