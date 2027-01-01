"use client";

import { createContext, useContext } from "react";

export type CampoContextValue = {
  id: string;
  describedBy?: string;
  invalid: boolean;
};

export const CampoContext = createContext<CampoContextValue | null>(null);

export function useCampoContext() {
  return useContext(CampoContext);
}