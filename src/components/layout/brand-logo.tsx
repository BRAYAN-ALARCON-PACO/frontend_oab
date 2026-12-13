import Image from "next/image";

import { site } from "@/config/site";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  className?: string;
};

const sizes = {
  sm: { box: "size-10 p-0.5", img: "h-9 w-auto" },
  md: { box: "size-14 p-1", img: "h-12 w-auto" },
  lg: { box: "size-28 p-1.5 sm:size-32", img: "h-24 w-auto sm:h-28" },
} as const;

export function BrandLogo({
  size = "sm",
  priority = false,
  className,
}: BrandLogoProps) {
  const frame = sizes[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-white/80",
        frame.box,
        className,
      )}
    >
      <Image
        src={site.logo.src}
        alt={site.logo.alt}
        width={site.logo.width}
        height={site.logo.height}
        priority={priority}
        className={cn("object-contain", frame.img)}
      />
    </span>
  );
}
