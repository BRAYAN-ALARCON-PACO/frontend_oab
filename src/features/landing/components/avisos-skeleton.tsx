import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

export function AvisosSkeleton() {
  return (
    <section
      id="avisos"
      aria-busy="true"
      aria-labelledby="avisos-titulo"
      className="bg-fondo py-20 sm:py-24"
    >
      <div className="page-wrap">
        <SectionHeading
          titleId="avisos-titulo"
          eyebrow={site.avisos.eyebrow}
          title={site.avisos.title}
          description={site.avisos.description}
        />
        <div className="mt-10 flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-9 w-24 rounded-full" />
          ))}
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-56 w-full" />
          ))}
        </div>
      </div>
    </section>
  );
}