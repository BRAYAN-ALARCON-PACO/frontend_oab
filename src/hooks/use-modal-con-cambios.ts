"use client";

import type { FieldValues, UseFormReturn } from "react-hook-form";

export function useModalConCambios<T extends FieldValues>(form: UseFormReturn<T>) {
  return {
    confirmarCierre: form.formState.isDirty,
  };
}