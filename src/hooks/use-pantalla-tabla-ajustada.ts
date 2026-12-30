"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 1024px) and (min-height: 640px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function snapshot() {
  return window.matchMedia(QUERY).matches;
}

/** Viewport donde aplica scroll interno de tabla (≥ lg y alto ≥ 640 px). SSR: false. */
export function usePantallaTablaAjustada(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}