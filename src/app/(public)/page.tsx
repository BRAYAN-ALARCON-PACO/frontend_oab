import { Suspense } from "react";

import { AboutSection } from "@/features/landing/components/about";
import { AvisosSection } from "@/features/landing/components/avisos";
import { AvisosSkeleton } from "@/features/landing/components/avisos-skeleton";
import { CalendarSection } from "@/features/landing/components/calendar";
import { CalendarSkeleton } from "@/features/landing/components/calendar-skeleton";
import { ContactSection } from "@/features/landing/components/contact";
import { CtaSection } from "@/features/landing/components/cta";
import { FaqSection } from "@/features/landing/components/faq";
import { GallerySection } from "@/features/landing/components/gallery";
import { HeroSection } from "@/features/landing/components/hero";
import { LevelsSection } from "@/features/landing/components/levels";
import { MarqueeSection } from "@/features/landing/components/marquee";
import { PortalSection } from "@/features/landing/components/portal";
import { VocacionalSection } from "@/features/landing/components/vocacional";

export default function HomePage() {
  return (
    <main id="contenido">
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <LevelsSection />
      <PortalSection />
      <VocacionalSection />
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarSection />
      </Suspense>
      <Suspense fallback={<AvisosSkeleton />}>
        <AvisosSection />
      </Suspense>
      <GallerySection />
      <FaqSection />
      <ContactSection />
      <CtaSection />
    </main>
  );
}