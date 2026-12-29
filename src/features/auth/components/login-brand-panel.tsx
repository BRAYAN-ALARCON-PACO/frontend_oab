import Image from "next/image";

import { LoginOrbitHero } from "@/features/auth/components/login-orbit-hero";
import { LoginPanelUnion } from "@/features/auth/components/login-panel-union";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function LoginBrandPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "login-brand-panel login-hero-bg relative flex min-w-0 flex-col items-center justify-center overflow-x-hidden px-4 py-8 text-center lg:overflow-visible lg:px-8 lg:py-12",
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

      <div className="login-brand-content relative z-10 flex w-full flex-col items-center gap-4 lg:gap-6">
        <LoginOrbitHero />
        <div className="max-w-md space-y-2 px-2">
          <p className="login-brand-title text-lg font-semibold leading-snug sm:text-xl lg:text-2xl">
            {site.name}
          </p>
          <p className="text-sm text-[#A9D5F2]/85 sm:text-base">{site.motto}</p>
        </div>
      </div>
    </div>
  );
}