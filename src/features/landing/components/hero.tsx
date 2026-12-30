"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { BellIcon, ClipboardCheckIcon, NotebookPenIcon } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { PortalIngresoLink } from "@/components/layout/portal-ingreso-link";
import { Button } from "@/components/ui/button";
import { Counter } from "@/components/ui/motion/counter";
import { TextAnimate } from "@/components/ui/text-animate";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

const cardIcons = {
  notas: NotebookPenIcon,
  asistencia: ClipboardCheckIcon,
  citaciones: BellIcon,
} as const;

function HeroTitle({ title }: { title: string }) {
  const reduce = useReducedMotion();

  const titleClassName =
    "font-display max-w-[18ch] text-balance text-[2.4rem] leading-[1.04] font-extrabold tracking-tight drop-shadow-[0_4px_28px_rgba(0,0,0,0.45)] sm:max-w-none sm:text-[2.85rem] md:text-6xl lg:text-[4.1rem] lg:leading-[1.02] xl:text-[4.6rem]";

  if (reduce) {
    return (
      <h1 id="hero-title" className={cn(titleClassName, "text-white")}>
        {title}
      </h1>
    );
  }

  return (
    <TextAnimate
      as="h1"
      id="hero-title"
      animation="blurInUp"
      by="word"
      startOnView={false}
      once
      delay={0.12}
      duration={1.35}
      className={titleClassName}
      segmentClassName="bg-gradient-to-b from-white via-white to-sky-200 bg-clip-text text-transparent [text-shadow:none]"
      accessible
    >
      {title}
    </TextAnimate>
  );
}

function FloatingCards() {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 80, damping: 18, mass: 0.6 });
  const springY = useSpring(y, { stiffness: 80, damping: 18, mass: 0.6 });

  useEffect(() => {
    const media = window.matchMedia("(pointer: fine)");
    const sync = () => setFine(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  function onMove(event: MouseEvent<HTMLDivElement>) {
    if (reduce || !fine) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(px * 18);
    y.set(py * 14);
  }

  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      className="relative mx-auto aspect-square w-full max-w-md"
      style={fine && !reduce ? { x: springX, y: springY } : undefined}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <motion.div
        className="absolute inset-6 rounded-[2.25rem] border border-white/20 bg-white/10 shadow-[var(--shadow-float)] backdrop-blur-xl"
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute inset-0 grid place-items-center"
        animate={reduce ? undefined : { scale: [1, 1.02, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <BrandLogo size="lg" priority className="shadow-[0_24px_60px_-20px_rgb(0_0_0_/_0.45)]" />
      </motion.div>

      {site.hero.floatingCards.map((card, index) => {
        const Icon = cardIcons[card.id];
        const positions = [
          "top-4 left-0 sm:-left-4",
          "top-1/3 right-0 sm:-right-6",
          "bottom-6 left-6 sm:left-0",
        ];
        const tones = {
          celeste:
            "bg-white text-marino-950 dark:bg-marino-900/95 dark:text-white dark:ring-1 dark:ring-white/15",
          blanco: "bg-marino-900/90 text-white ring-1 ring-white/15",
          marino:
            "bg-white text-marino-950 dark:bg-marino-900/95 dark:text-white dark:ring-1 dark:ring-white/15",
        } as const;

        return (
          <article
            key={card.id}
            className={cn(
              "absolute flex items-center gap-3 rounded-2xl px-3.5 py-3 shadow-[var(--shadow-float)] backdrop-blur-md transition-transform duration-300 hover:scale-[1.03]",
              tones[card.tone],
              positions[index],
            )}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-celeste-400/15 text-celeste-500 dark:bg-celeste-400/20 dark:text-celeste-300">
              <Icon className="size-4" aria-hidden />
            </span>
            <span>
              <span className="block text-xs font-semibold">{card.label}</span>
              <span className="block text-[11px] opacity-70">{card.value}</span>
            </span>
          </article>
        );
      })}
    </motion.div>
  );
}

export function HeroSection() {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
    >
      <div className="hero-mesh absolute inset-0" />
      <div className="hero-dots absolute inset-0 opacity-70" />
      <div className="grid-fade absolute inset-0 opacity-60" />

      <div className="page-wrap relative z-10 grid items-center gap-10 pt-28 pb-16 min-[360px]:min-h-0 lg:min-h-[min(100svh,920px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:pt-36 lg:pb-24">
        <div>
          <p className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-celeste-200 uppercase backdrop-blur-sm">
            {site.hero.eyebrow}
          </p>
          <div className="mt-4">
            <HeroTitle title={site.hero.title} />
          </div>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-white/80 sm:text-lg">
            {site.hero.subtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="celeste">
              <PortalIngresoLink />
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={site.hero.secondaryHref}>{site.hero.secondaryCta}</Link>
            </Button>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {site.stats.map((stat) => (
              <div
                key={stat.id}
                className="glass-card rounded-2xl border-white/20 bg-white/10 px-3 py-4 text-center shadow-[var(--shadow-float)] backdrop-blur-md"
              >
                <dt className="text-[11px] font-medium tracking-wide text-white/65 uppercase">
                  {stat.label}
                </dt>
                <dd className="font-display mt-1 text-2xl font-bold text-celeste-300 sm:text-3xl">
                  <Counter value={stat.value} confirmed={stat.confirmed} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <FloatingCards />
      </div>
    </section>
  );
}
