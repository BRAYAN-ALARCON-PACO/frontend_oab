import { cn } from "@/lib/utils";

/** Borde orgánico (lado foto); capas desplazadas hacia la foto para el fade. */
const EDGE_LAYER3 =
  "M 100 0 L 100 1000 L 54 1000 C 26 918, 70 838, 38 758 C 8 678, 76 598, 34 518 C 6 438, 74 358, 40 278 C 12 198, 68 118, 44 42 C 30 14, 52 0, 47 0 L 100 0 Z";

const EDGE_LAYER2 =
  "M 100 0 L 100 1000 L 62 1000 C 34 922, 78 842, 46 762 C 16 682, 84 602, 42 522 C 14 442, 82 362, 48 282 C 20 202, 76 122, 52 46 C 38 18, 60 0, 55 0 L 100 0 Z";

const EDGE_LAYER1 =
  "M 100 0 L 100 1000 L 70 1000 C 42 926, 86 846, 54 766 C 24 686, 92 606, 50 526 C 22 446, 90 366, 56 286 C 28 206, 84 126, 60 50 C 46 22, 68 0, 63 0 L 100 0 Z";

const EDGE_STROKE =
  "M 54 1000 C 26 918, 70 838, 38 758 C 8 678, 76 598, 34 518 C 6 438, 74 358, 40 278 C 12 198, 68 118, 44 42 C 30 14, 52 0, 47 0";

const EDGE_H_LAYER3 =
  "M 0 100 L 1000 100 L 1000 54 C 918 26, 838 70, 758 38 C 678 8, 598 76, 518 34 C 438 6, 358 74, 278 40 C 198 12, 118 68, 42 44 C 14 30, 0 52, 0 47 L 0 100 Z";

const EDGE_H_LAYER2 =
  "M 0 100 L 1000 100 L 1000 62 C 922 34, 842 78, 762 46 C 682 16, 602 84, 522 42 C 442 14, 362 82, 282 48 C 202 20, 122 76, 46 52 C 18 38, 0 60, 0 55 L 0 100 Z";

const EDGE_H_LAYER1 =
  "M 0 100 L 1000 100 L 1000 70 C 926 42, 846 86, 766 54 C 686 24, 606 92, 526 50 C 446 22, 366 90, 286 56 C 206 28, 126 84, 50 60 C 22 46, 0 68, 0 63 L 0 100 Z";

const EDGE_H_STROKE =
  "M 1000 54 C 918 26, 838 70, 758 38 C 678 8, 598 76, 518 34 C 438 6, 358 74, 278 40 C 198 12, 118 68, 42 44 C 14 30, 0 52, 0 47";

function UnionLayers({
  layer1,
  layer2,
  layer3,
  stroke,
  glowId,
  viewBox,
  className,
}: {
  layer1: string;
  layer2: string;
  layer3: string;
  stroke: string;
  glowId: string;
  viewBox: string;
  className?: string;
}) {
  return (
    <svg
      className={cn("login-panel-union-svg block size-full", className)}
      viewBox={viewBox}
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <filter
          id={glowId}
          x="-30%"
          y="-3%"
          width="160%"
          height="106%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d={layer1}
        className="login-panel-union-fill"
        fill="var(--login-form-bg)"
        opacity={0.25}
      />
      <path
        d={layer2}
        className="login-panel-union-fill"
        fill="var(--login-form-bg)"
        opacity={0.55}
      />
      <path
        d={layer3}
        className="login-panel-union-fill"
        fill="var(--login-form-bg)"
        opacity={1}
      />
      <path
        d={stroke}
        fill="none"
        stroke="#8BC6F0"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        filter={`url(#${glowId})`}
        opacity={0.85}
      />
    </svg>
  );
}

export function LoginPanelUnion() {
  return (
    <>
      <div
        className={cn(
          "login-panel-union login-panel-union--vertical",
          "pointer-events-none absolute top-0 right-0 z-[3] hidden h-full translate-x-1/2 lg:block",
        )}
      >
        <UnionLayers
          layer1={EDGE_LAYER1}
          layer2={EDGE_LAYER2}
          layer3={EDGE_LAYER3}
          stroke={EDGE_STROKE}
          glowId="login-union-glow-v"
          viewBox="0 0 100 1000"
        />
      </div>
      <div
        className={cn(
          "login-panel-union login-panel-union--horizontal",
          "pointer-events-none absolute right-0 bottom-0 left-0 z-[3] translate-y-1/2 lg:hidden",
        )}
      >
        <UnionLayers
          layer1={EDGE_H_LAYER1}
          layer2={EDGE_H_LAYER2}
          layer3={EDGE_H_LAYER3}
          stroke={EDGE_H_STROKE}
          glowId="login-union-glow-h"
          viewBox="0 0 1000 100"
        />
      </div>
    </>
  );
}