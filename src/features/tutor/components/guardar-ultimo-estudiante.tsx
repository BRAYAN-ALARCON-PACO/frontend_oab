"use client";

import { useEffect, useRef } from "react";

import { guardarUltimoEstudiante } from "@/features/tutor/actions";

export function GuardarUltimoEstudiante({ idEstudiante }: { idEstudiante: number }) {
  const ultimoGuardado = useRef<number | null>(null);

  useEffect(() => {
    if (ultimoGuardado.current === idEstudiante) return;
    ultimoGuardado.current = idEstudiante;
    void guardarUltimoEstudiante(idEstudiante);
  }, [idEstudiante]);

  return null;
}