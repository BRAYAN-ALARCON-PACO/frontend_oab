"use client";

import * as React from "react";

import { useCampoContext } from "@/components/shared/campo-context";
import { cn } from "@/lib/utils";

export type OpcionSelect = {
  value: string;
  label: string;
};

const selectClassName =
  "select-filtro h-11 w-full appearance-none rounded-xl border border-marino-900/15 bg-card bg-[length:1rem] bg-[position:right_0.75rem_center] bg-no-repeat px-3 pr-9 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-celeste-400 focus-visible:ring-2 focus-visible:ring-celeste-400/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/30 dark:border-celeste-400/20";

const chevronSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

export const SelectCampo = React.forwardRef<
  HTMLSelectElement,
  React.ComponentProps<"select"> & { options: OpcionSelect[] }
>(function SelectCampo(
  {
    className,
    options,
    id,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    style,
    children,
    ...props
  },
  ref,
) {
  const campo = useCampoContext();
  return (
    <select
      ref={ref}
      id={id ?? campo?.id}
      data-slot="campo-control"
      aria-describedby={ariaDescribedby ?? campo?.describedBy}
      aria-invalid={ariaInvalid ?? (campo?.invalid ? true : undefined)}
      className={cn(selectClassName, className)}
      style={{
        backgroundImage: chevronSvg,
        ...style,
      }}
      {...props}
    >
      {children}
      {options.map((op) => (
        <option key={op.value} value={op.value}>
          {op.label}
        </option>
      ))}
    </select>
  );
});