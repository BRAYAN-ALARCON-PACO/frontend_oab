import Image from "next/image";

import { LoginOrbitHero } from "@/features/auth/components/login-orbit-hero";
import { LoginPanelUnion } from "@/features/auth/components/login-panel-union";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function LoginBrandPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "login-brand-panel login-hero-bg relative flex min-w-0 flex-col items-center justify-center overflow-hidden px-4 pt-4 pb-[calc(var(--login-union-height)+0.75rem)] text-center max-lg:pt-5 lg:h-full lg:overflow-visible lg:px-8 lg:py-10",
        className,
      )}
    >
      <div className="login-hero-photo-wrap pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/images/colegio.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="login-hero-photo object-cover object-[40%_48%] blur-[3px] scale-105"
        />
        <div className="login-hero-overlay absolute inset-0" aria-hidden />
      </div>

      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden lg:overflow-visible">
        <span
          className="absolute left-1/2 top-1/3 size-64 -translate-x-1/2 rounded-full bg-[#A9D5F2]/12 blur-3xl"
          aria-hidden
        />
        <span
          className="absolute right-1/4 bottom-1/4 size-48 rounded-full bg-[#8BC6F0]/8 blur-3xl"
          aria-hidden
        />
      </div>

      <LoginPanelUnion />

      <div className="login-brand-content relative z-10 flex w-full flex-col items-center gap-2.5 max-lg:gap-2 lg:gap-6">
        <LoginOrbitHero />
        <div className="login-brand-copy max-w-md space-y-1.5 px-2 max-lg:pb-0.5 lg:space-y-2.5">
          <p className="login-brand-eyebrow hidden font-display text-[0.65rem] font-semibold tracking-[0.2em] text-[#A9D5F2]/90 uppercase sm:text-[0.7rem] min-[400px]:block">
            Comunidad educativa
          </p>
          <p className="login-brand-title font-display text-base font-extrabold leading-snug tracking-tight sm:text-xl lg:text-2xl">
            {site.name}
          </p>
          <p className="login-brand-motto font-display text-xs font-semibold tracking-tight sm:text-base">
            {site.motto}
          </p>
        </div>
      </div>
    </div>
  );
}