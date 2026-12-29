"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { ShineBorder } from "@/components/ui/shine-border";
import { cn } from "@/lib/utils";

type AuthAccessCardProps = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
};

export function AuthAccessCard({
  children,
  className,
  innerClassName,
}: AuthAccessCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "login-access-card-shell relative z-[1] w-full max-w-md",
        className,
      )}
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="login-access-card w-full overflow-hidden rounded-2xl">
        <ShineBorder
          borderWidth={2}
          duration={12}
          shineColor={[
            "var(--login-shine-1)",
            "var(--login-shine-2)",
            "var(--login-shine-3)",
          ]}
          className="rounded-2xl"
        />
        <div
          className={cn(
            "login-access-card-inner relative rounded-[calc(1rem-2px)] p-4 sm:p-6 lg:p-8",
            innerClassName,
          )}
        >
          {children}
        </div>
      </div>
    </motion.div>
  );
}