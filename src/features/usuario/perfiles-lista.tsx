"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { nombreCompleto } from "@/lib/usuario-display";

type Columna = { key: string; header: string; render: (row: Record<string, unknown>) => string };

type PerfilesListaProps = {
  titulo: string;
  cargar: () => Promise<Record<string, unknown>[]>;
  columnasExtra?: Columna[];
};

export function PerfilesLista({ titulo, cargar, columnasExtra = [] }: PerfilesListaProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  void (async () => {
      setLoading(true);
      try {
        setRows(await cargar());
      } catch (error) {
        toast.error(mensajeDesdeAxios(error));
      } finally {
        setLoading(false);
      }
    })();
  }, [cargar]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Nombre</th>
                <th className="px-4 py-3 text-left">Username</th>
                <th className="px-4 py-3 text-left">CI</th>
                {columnasExtra.map((col) => (
                  <th key={col.key} className="px-4 py-3 text-left">
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={3 + columnasExtra.length}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    Cargando…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={3 + columnasExtra.length}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    Sin registros
                  </td>
                </tr>
              ) : (
                rows.map((row, idx) => {
                  const usuario = row.usuario as {
                    username: string;
                    ci: string;
                    nombre: string;
                    paterno: string;
                    materno: string | null;
                    idUsuario: number;
                  };
                  return (
                    <tr key={usuario.idUsuario ?? idx} className="border-t border-border/70">
                      <td className="px-4 py-3 font-medium">{nombreCompleto(usuario)}</td>
                      <td className="px-4 py-3">@{usuario.username}</td>
                      <td className="px-4 py-3">{usuario.ci}</td>
                      {columnasExtra.map((col) => (
                        <td key={col.key} className="px-4 py-3">
                          {col.render(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}