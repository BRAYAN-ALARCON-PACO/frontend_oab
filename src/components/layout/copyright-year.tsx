"use client";

import { useSyncExternalStore } from "react";

import { site } from "@/config/site";

function anioActual(): number {
  return new Date().getFullYear();
}

export function CopyrightYear() {
  const year = useSyncExternalStore(
    () => () => {},
    anioActual,
    () => site.footer.copyrightYear,
  );

  return <>{year}</>;
}