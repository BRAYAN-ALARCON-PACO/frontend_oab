"use client";

import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  Clock,
  FileText,
  Users,
  type LucideIcon,
} from "lucide-react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { OrbitingCircles } from "@/components/ui/orbiting-circles";
import { cn } from "@/lib/utils";

function OrbitGlassIcon({
  icon: Icon,
  size,
}: {
  icon: LucideIcon;
  size: number;
}) {
  const iconPx = size <= 44 ? 20 : 22;
  return (
    <span
      className="flex items-center justify-center rounded-full border border-[#8BC6F0]/35 bg-[#111C2E]/75 shadow-[0_0_18px_rgba(139,198,240,0.35)]"
      style={{ width: size, height: size }}
    >
      <Icon
        className="text-[#A9D5F2]"
        style={{ width: iconPx, height: iconPx }}
        aria-hidden
      />
    </span>
  );
}

const INNER_ICONS = [BookOpen, CalendarCheck, Award] as const;
const OUTER_ICONS = [BarChart3, Clock, Bell, Users, FileText] as const;

function OrbitStage({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex size-[480px] items-center justify-center",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 flex size-full items-center justify-center">
        <span
          className="absolute size-[230px] rounded-full border border-[#A9D5F2]/20"
          aria-hidden
        />
        <span
          className="absolute size-[400px] rounded-full border border-[#A9D5F2]/20"
          aria-hidden
        />

        <span
          className="absolute size-36 rounded-full bg-[#A9D5F2]/20 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10">
          <BrandLogo
            priority
            className="size-28 rounded-2xl p-1.5 shadow-[0_0_40px_rgba(169,213,242,0.45)] ring-[#8BC6F0]/30"
          />
        </div>

        <OrbitingCircles radius={115} duration={24} path={false} iconSize={48}>
          {INNER_ICONS.map((Icon) => (
            <OrbitGlassIcon key={Icon.displayName ?? Icon.name} icon={Icon} size={48} />
          ))}
        </OrbitingCircles>

        <OrbitingCircles
          radius={200}
          duration={40}
          reverse
          path={false}
          iconSize={44}
        >
          {OUTER_ICONS.map((Icon) => (
            <OrbitGlassIcon key={Icon.displayName ?? Icon.name} icon={Icon} size={44} />
          ))}
        </OrbitingCircles>
      </div>
    </div>
  );
}

export function LoginOrbitHero() {
  return (
    <div
      className="relative mx-auto w-full max-w-full overflow-hidden"
      aria-hidden
    >
      <div className="relative mx-auto hidden lg:block">
        <OrbitStage />
      </div>
      <div
        className="relative mx-auto lg:hidden"
        style={{ width: 264, height: 264 }}
      >
        <div className="absolute left-1/2 top-0 origin-top -translate-x-1/2 scale-[0.55]">
          <OrbitStage />
        </div>
      </div>
    </div>
  );
}