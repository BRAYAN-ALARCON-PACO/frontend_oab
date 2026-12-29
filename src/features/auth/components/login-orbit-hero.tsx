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
import Image from "next/image";

import { site } from "@/config/site";
import { OrbitingCircles } from "@/components/ui/orbiting-circles";
import { cn } from "@/lib/utils";

const INNER_R = 125;
const OUTER_R = 205;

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
        "relative mx-auto flex size-[480px] shrink-0 items-center justify-center",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 flex size-full items-center justify-center">
        <span
          className="absolute rounded-full border border-[#A9D5F2]/20"
          style={{ width: INNER_R * 2, height: INNER_R * 2 }}
          aria-hidden
        />
        <span
          className="absolute rounded-full border border-[#A9D5F2]/20"
          style={{ width: OUTER_R * 2, height: OUTER_R * 2 }}
          aria-hidden
        />

        <span
          className="absolute size-40 rounded-full bg-[#A9D5F2]/20 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10 flex items-center justify-center">
          <Image
            src={site.logo.src}
            alt=""
            width={site.logo.width}
            height={site.logo.height}
            priority
            className="h-[150px] w-auto object-contain drop-shadow-[0_8px_28px_rgba(169,213,242,0.55)]"
            aria-hidden
          />
        </div>

        <OrbitingCircles
          radius={INNER_R}
          duration={24}
          path={false}
          iconSize={48}
        >
          {INNER_ICONS.map((Icon, i) => (
            <OrbitGlassIcon key={i} icon={Icon} size={48} />
          ))}
        </OrbitingCircles>

        <OrbitingCircles
          radius={OUTER_R}
          duration={40}
          reverse
          path={false}
          iconSize={44}
        >
          {OUTER_ICONS.map((Icon, i) => (
            <OrbitGlassIcon key={i} icon={Icon} size={44} />
          ))}
        </OrbitingCircles>
      </div>
    </div>
  );
}

export function LoginOrbitHero() {
  return (
    <div
      className="relative mx-auto w-full max-w-full overflow-visible"
      aria-hidden
    >
      <div className="login-orbit-scale-slot relative mx-auto hidden lg:block">
        <div className="login-orbit-scale-inner">
          <OrbitStage />
        </div>
      </div>
      <div
        className="relative mx-auto lg:hidden"
        style={{ width: 220, height: 220 }}
      >
        <div className="absolute left-1/2 top-0 origin-top -translate-x-1/2 scale-[0.46]">
          <OrbitStage />
        </div>
      </div>
    </div>
  );
}