"use client";

import { cn } from "@/lib/utils";

export type BloqueHorarioDocente = {
  idDia: number;
  dia: string;
  horaIni: string;
  horaFin: string;
  materia: { nombre: string };
  curso?: {
    grado: string;
    paralelo: string;
  };
};

const DIAS_LV = [
  { id: 1, label: "Lunes" },
  { id: 2, label: "Martes" },
  { id: 3, label: "Miércoles" },
  { id: 4, label: "Jueves" },
  { id: 5, label: "Viernes" },
];

function normalizarDia(dia: string) {
  return dia
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function idDiaDesdeNombre(dia: string): number | null {
  const n = normalizarDia(dia);
  if (n.startsWith("lunes")) return 1;
  if (n.startsWith("martes")) return 2;
  if (n.startsWith("miercoles")) return 3;
  if (n.startsWith("jueves")) return 4;
  if (n.startsWith("viernes")) return 5;
  return null;
}

export function DocenteHorarioGrid({ bloques }: { bloques: BloqueHorarioDocente[] }) {
  const porDia = new Map<number, BloqueHorarioDocente[]>();
  for (const b of bloques) {
    const id = b.idDia >= 1 && b.idDia <= 5 ? b.idDia : idDiaDesdeNombre(b.dia);
    if (id == null) continue;
    const lista = porDia.get(id) ?? [];
    lista.push(b);
    porDia.set(id, lista);
  }
  for (const [, lista] of porDia) {
    lista.sort((a, c) => String(a.horaIni).localeCompare(String(c.horaIni)));
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {DIAS_LV.map((d) => {
        const items = porDia.get(d.id) ?? [];
        return (
          <div
            key={d.id}
            className="flex min-h-[200px] flex-col rounded-2xl border border-violet-500/20 bg-gradient-to-b from-violet-500/10 to-transparent p-3"
          >
            <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-300">
              {d.label}
            </p>
            <div className="flex flex-1 flex-col gap-2">
              {items.map((b, i) => (
                <div
                  key={`${b.horaIni}-${i}`}
                  className={cn(
                    "rounded-xl border border-border/50 bg-background/90 p-2.5 text-xs shadow-sm",
                    "ring-1 ring-cyan-400/10",
                  )}
                >
                  <p className="font-semibold text-foreground">
                    {b.materia.nombre}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {String(b.horaIni).slice(0, 5)} – {String(b.horaFin).slice(0, 5)}
                  </p>
                  {b.curso ? (
                    <p className="mt-1 text-[11px] text-cyan-700 dark:text-cyan-300">
                      {b.curso.grado} · Par. {b.curso.paralelo}
                    </p>
                  ) : null}
                </div>
              ))}
              {!items.length ? (
                <p className="m-auto text-center text-[11px] text-muted-foreground">
                  Sin clases
                </p>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}