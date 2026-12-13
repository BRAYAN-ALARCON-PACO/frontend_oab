"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { supervisaService } from "@/services/supervisa.service";
import type { Supervisa } from "@/types/usuario";
import { useAuthStore } from "@/stores/auth.store";

export function TutorEstudiantesPanel() {
  const usuario = useAuthStore((s) => s.usuario);
  const idTutor = usuario?.tutor?.idUsuarioTutor;
  const [items, setItems] = useState<Supervisa[]>([]);
  const [loading, setLoading] = useState(true);

  const cargar = useCallback(async () => {
    if (!idTutor) return;
    setLoading(true);
    try {
      setItems(await supervisaService.listarPorTutor(idTutor));
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  }, [idTutor]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  if (!idTutor) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          No se encontró el perfil de tutor en su sesión.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estudiantes a cargo</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No tiene estudiantes asignados.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={`${item.idUsuarioEstudiante}-${item.idUsuarioTutor}`}
                className="rounded-xl border border-border px-4 py-3 text-sm"
              >
                <p className="font-medium">Estudiante #{item.idUsuarioEstudiante}</p>
                <p className="text-muted-foreground">
                  Parentesco: {item.parentesco}
                  {item.esPrincipal ? " · Principal" : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}