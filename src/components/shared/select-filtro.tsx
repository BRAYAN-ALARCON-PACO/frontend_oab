import { Label } from "@/components/ui/label";
import {
  SelectCampo,
  type OpcionSelect,
} from "@/components/shared/select-campo";
import { cn } from "@/lib/utils";

export type OpcionSelectFiltro = OpcionSelect;

type SelectFiltroProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: OpcionSelectFiltro[];
  className?: string;
  ocultarLabel?: boolean;
};

/** Alias de toolbar: etiqueta + `SelectCampo`. */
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
      <SelectCampo
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={options}
      />
    </div>
  );
}