"use client";

import { ChevronsUpDown, GraduationCap } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { etiquetaCursoEstudiante, nombreCompletoEstudiante } from "@/features/tutor/lib/estudiante-display";
import { useEstudianteActivo } from "@/features/tutor/hooks/use-estudiante-activo";
import { useMisEstudiantes } from "@/features/tutor/hooks/use-mis-estudiantes";
import { cn } from "@/lib/utils";

function sufijoRutaTutor(pathname: string) {
  const match = pathname.match(/^\/tutor\/\d+(\/.*)?$/);
  return match?.[1] ?? "";
}

export function SelectorEstudiante() {
  const pathname = usePathname();
  const router = useRouter();
  const { estudiantes, loading } = useMisEstudiantes();
  const { estudiante, idRuta } = useEstudianteActivo();
  const [sheetOpen, setSheetOpen] = useState(false);

  if (!pathname.startsWith("/tutor")) {
    return null;
  }

  const idActivo = idRuta ?? estudiante?.idEstudiante;

  const cambiar = (nuevoId: string) => {
    const sufijo = sufijoRutaTutor(pathname);
    router.push(`/tutor/${nuevoId}${sufijo}`);
    setSheetOpen(false);
  };

  const etiqueta =
    estudiante && idActivo === estudiante.idEstudiante
      ? `${nombreCompletoEstudiante(estudiante)} · ${etiquetaCursoEstudiante(estudiante) ?? "Sin curso"}`
      : loading
        ? "Cargando…"
        : "Estudiante";

  const contenidoLista = (
    <>
      <DropdownMenuLabel>Estudiantes a cargo</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={idActivo != null ? String(idActivo) : undefined}
        onValueChange={cambiar}
      >
        {estudiantes.map((item) => (
          <DropdownMenuRadioItem
            key={item.idEstudiante}
            value={String(item.idEstudiante)}
          >
            <span className="flex flex-col">
              <span>{nombreCompletoEstudiante(item)}</span>
              <span className="text-xs text-muted-foreground">
                {etiquetaCursoEstudiante(item) ?? "Sin curso vigente"}
              </span>
            </span>
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onSelect={() => {
          router.push("/tutor/estudiantes");
        }}
      >
        Ver todos
      </DropdownMenuItem>
    </>
  );

  const prefijo = (
    <span className="shrink-0 text-sm font-medium text-muted-foreground sm:text-base">
      Viendo a:
    </span>
  );

  return (
  <div className="flex w-full min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
    {prefijo}
    {estudiantes.length === 1 && estudiante ? (
      <span className="truncate text-sm font-medium text-foreground sm:text-base">
        {etiqueta}
      </span>
    ) : (
    <>
      <div className="hidden min-w-0 sm:block">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 max-w-xs justify-between gap-2 text-sm sm:text-base"
              aria-label="Cambiar estudiante supervisado"
              disabled={loading || estudiantes.length === 0}
            >
              <GraduationCap className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{etiqueta}</span>
              <ChevronsUpDown className="size-4 shrink-0 opacity-60" aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            {contenidoLista}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="min-w-0 sm:hidden">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-between gap-2"
              aria-label="Cambiar estudiante supervisado"
              disabled={loading || estudiantes.length === 0}
            >
              <span className="truncate">{etiqueta}</span>
              <ChevronsUpDown className="size-4 shrink-0" aria-hidden />
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[70vh]">
            <SheetHeader>
              <SheetTitle>Estudiante activo</SheetTitle>
            </SheetHeader>
            <ul className="mt-4 space-y-1">
              {estudiantes.map((item) => (
                <li key={item.idEstudiante}>
                  <button
                    type="button"
                    className={cn(
                      "w-full rounded-xl px-3 py-3 text-left text-sm hover:bg-muted",
                      item.idEstudiante === idActivo && "bg-muted font-medium",
                    )}
                    onClick={() => cambiar(String(item.idEstudiante))}
                  >
                    <p>{nombreCompletoEstudiante(item)}</p>
                    <p className="text-xs text-muted-foreground">
                      {etiquetaCursoEstudiante(item) ?? "Sin curso vigente"}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
            <Button asChild variant="link" className="mt-4 px-0">
              <Link href="/tutor/estudiantes">Ver todos</Link>
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </>
    )}
  </div>
  );
}