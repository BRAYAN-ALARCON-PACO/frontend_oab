import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type OpcionSelectFiltro = {
  value: string;
  label: string;
};

type SelectFiltroProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: OpcionSelectFiltro[];
  className?: string;
  ocultarLabel?: boolean;
};

export function SelectFiltro({
  id,
  label,
  value,
  onChange,
  options,
  className,
  ocultarLabel,
}: SelectFiltroProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className={cn(ocultarLabel && "sr-only")}>
        {label}
      </Label>
      <select
        id={id}
        className="select-filtro h-11 w-full appearance-none rounded-xl border border-border bg-card bg-[length:1rem] bg-[position:right_0.75rem_center] bg-no-repeat px-3 pr-9 text-sm"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>
    </div>
  );
}