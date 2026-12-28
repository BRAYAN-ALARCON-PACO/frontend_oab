import { LoginOrbitHero } from "@/features/auth/components/login-orbit-hero";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function LoginBrandPanel({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "login-brand-panel login-hero-bg relative flex min-w-0 flex-col items-center justify-center px-4 py-8 text-center lg:px-8 lg:py-12",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <span
          className="absolute left-1/2 top-1/3 size-64 -translate-x-1/2 rounded-full bg-[#A9D5F2]/15 blur-3xl"
          aria-hidden
        />
        <span
          className="absolute bottom-1/4 right-1/4 size-48 rounded-full bg-[#8BC6F0]/10 blur-3xl"
          aria-hidden
        />
      </div>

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