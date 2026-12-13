"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: ReactNode;
  className?: string;
  label: string;
};

export function Marquee({ children, className, label }: MarqueeProps) {
  return (
    <div aria-label={label} className={cn("relative overflow-hidden", className)}>
      <div className="marquee-track flex w-max items-stretch gap-5 px-2 pr-8">
        <div className="flex items-stretch gap-5">{children}</div>
        <div className="flex items-stretch gap-5" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
