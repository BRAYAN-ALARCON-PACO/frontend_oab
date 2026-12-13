import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";

import { SectionHeading } from "./section-heading";

export function CalendarSkeleton() {
  return (
    <section
      id="calendario"
      aria-busy="true"
      aria-labelledby="calendario-titulo"
      className="bg-card py-20 sm:py-24"
    >
      <div className="page-wrap">
        <SectionHeading
          titleId="calendario-titulo"
          eyebrow={site.calendar.eyebrow}
          title={site.calendar.title}
          description={site.calendar.description}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-48 w-full" />
          ))}
        </div>
      </div>
    </section>
  );
}