"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  guardarUltimoEstudiante,
  limpiarUltimoEstudiante,
  obtenerUltimoEstudiante,
} from "@/features/tutor/actions";
import { TarjetaEstudiante } from "@/features/tutor/components/tarjeta-estudiante";
import { useMisEstudiantes } from "@/features/tutor/hooks/use-mis-estudiantes";

export function TutorEntradaPage() {
  const router = useRouter();
  const { estudiantes, loading, error, recargar } = useMisEstudiantes();
  const redirigiendo = useRef(false);

  useEffect(() => {
    if (loading || redirigiendo.current || error) return;
    if (estudiantes.length === 0) return;

    const decidir = async () => {
      if (estudiantes.length === 1) {
        redirigiendo.current = true;
        const id = estudiantes[0].idEstudiante;
        await guardarUltimoEstudiante(id);
        router.replace(`/tutor/${id}`);
        return;
      }

      const ultimo = await obtenerUltimoEstudiante();
      if (ultimo && estudiantes.some((e) => e.idEstudiante === ultimo)) {
        redirigiendo.current = true;
        router.replace(`/tutor/${ultimo}`);
        return;
      }

      if (ultimo != null) {
        await limpiarUltimoEstudiante();
      }
      redirigiendo.current = true;
      router.replace("/tutor/estudiantes");
    };

    void decidir();
  }, [estudiantes, error, loading, router]);

  if (loading || (estudiantes.length > 0 && !error)) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full max-w-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No se pudo cargar la información</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" onClick={() => void recargar()}>
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sin estudiantes asignados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>
          No tiene estudiantes bajo su supervisión. Comuníquese con la
          administración del colegio.
        </p>
        <Button asChild variant="secondary">
          <Link href="/tutor/perfil">Ir a mi perfil</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

export function TutorSeleccionEstudiantesPage() {
  const router = useRouter();
  const { estudiantes, loading, error, recargar } = useMisEstudiantes();

  const elegir = async (id: number) => {
    await guardarUltimoEstudiante(id);
    router.push(`/tutor/${id}`);
  };

  if (loading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="space-y-3 py-8">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button type="button" onClick={() => void recargar()}>
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (estudiantes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          No tiene estudiantes asignados. Contacte a administración.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Elija un estudiante</h2>
        <p className="text-sm text-muted-foreground">
          Verá solo la información del estudiante seleccionado.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {estudiantes.map((est) => (
          <TarjetaEstudiante
            key={est.idEstudiante}
            estudiante={est}
            onElegir={(id) => void elegir(id)}
          />
        ))}
      </div>
    </div>
  );
}