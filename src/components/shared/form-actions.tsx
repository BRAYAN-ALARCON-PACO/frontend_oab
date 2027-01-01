import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function FormActions({
  cancelar,
  principal,
  className,
}: {
  cancelar?: ReactNode;
  principal: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3",
        className,
      )}
    >
      {cancelar ? (
        <div className="[&_button]:min-h-11 [&_button]:w-full sm:[&_button]:w-auto">
          {cancelar}
        </div>
      ) : null}
      <div className="[&_button]:min-h-11 [&_button]:w-full sm:[&_button]:w-auto">
        {principal}
      </div>
    </div>
  );
}