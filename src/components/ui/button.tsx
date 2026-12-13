import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap transition-[transform,opacity,background-color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-celeste-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-marino-900 text-white shadow-sm hover:bg-marino-800",
        celeste:
          "bg-celeste-400 text-marino-950 shadow-sm hover:bg-celeste-300",
        outline:
          "border border-white/30 bg-transparent text-white hover:bg-white/10",
        secondary:
          "border border-marino-900/15 bg-card text-marino-950 hover:bg-fondo dark:border-celeste-400/20 dark:text-foreground dark:hover:bg-secondary",
        ghost:
          "text-marino-950 hover:bg-marino-950/5 dark:text-foreground dark:hover:bg-white/8",
        link: "rounded-none text-marino-900 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
