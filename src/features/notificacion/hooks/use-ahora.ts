"use client";

import { useSyncExternalStore } from "react";

/** Epoch fijo para SSR/PPR (2026-01-01 12:00 UTC). */
const SERVER_SNAPSHOT_MS = 1_767_283_200_000;

const INTERVALO_MS = 5 * 60 * 1000;

let ahoraCliente = SERVER_SNAPSHOT_MS;
let intervalo: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function iniciarTick() {
  if (intervalo != null) return;
  ahoraCliente = Date.now();
  intervalo = setInterval(() => {
    ahoraCliente = Date.now();
    for (const l of listeners) l();
  }, INTERVALO_MS);
}

function suscribir(callback: () => void) {
  iniciarTick();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && intervalo != null) {
      clearInterval(intervalo);
      intervalo = null;
    }
  };
}

function snapshotCliente() {
  return ahoraCliente;
}

export function useAhora(): number {
  return useSyncExternalStore(suscribir, snapshotCliente, () => SERVER_SNAPSHOT_MS);
}

/** @deprecated Usar useAhora */
export const useAhoraMinuto = useAhora;

export function useClienteHidratado(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}