"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 767px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function snapshot() {
  return window.matchMedia(QUERY).matches;
}

/** `true` en viewport ≤767px; en servidor asume escritorio. */
export function useEsMovil(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}