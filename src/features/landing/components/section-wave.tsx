import { cn } from "@/lib/utils";

type SectionWaveProps = {
  fill: "fondo" | "white" | "marino";
  className?: string;
};

const fills = {
  fondo: "fill-fondo",
  white: "fill-white",
  marino: "fill-marino-950",
} as const;

export function SectionWave({ fill, className }: SectionWaveProps) {
  return (
    <div
      className={cn("-mb-px overflow-hidden leading-none", className)}
      aria-hidden
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14"
      >
        <path
          d="M0 28c180 28 360-28 540-8s360 48 540 20 360-40 360-8v40H0V28z"
          className={fills[fill]}
        />
      </svg>
    </div>
  );
}
