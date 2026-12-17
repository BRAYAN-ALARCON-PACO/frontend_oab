"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { guardarUltimoEstudiante } from "@/features/tutor/actions";
import { TarjetaEstudiante } from "@/features/tutor/components/tarjeta-estudiante";
import { useMisEstudiantes } from "@/features/tutor/hooks/use-mis-estudiantes";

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