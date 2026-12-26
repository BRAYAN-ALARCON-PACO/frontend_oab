"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { nombreCompleto } from "@/lib/usuario-display";
import { crearSupervisaSchema, type CrearSupervisaFormValues } from "@/schemas/supervisa.schema";
import { perfilService } from "@/services/usuario.service";
import { supervisaService } from "@/services/supervisa.service";
import type { Supervisa } from "@/types/usuario";

export function SupervisionPanel() {
  const [items, setItems] = useState<Supervisa[]>([]);
  const [estudiantes, setEstudiantes] = useState<{ id: number; label: string }[]>([]);
  const [tutores, setTutores] = useState<{ id: number; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [eliminar, setEliminar] = useState<Supervisa | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const form = useForm<CrearSupervisaFormValues>({
    resolver: zodResolver(crearSupervisaSchema),
    defaultValues: {
      idUsuarioEstudiante: 0,
      idUsuarioTutor: 0,
      parentesco: "",
      esPrincipal: false,
    },
  });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const [lista, est, tut] = await Promise.all([
        supervisaService.listar(),
        perfilService.listarEstudiantes(),
        perfilService.listarTutores(),
      ]);
      setItems(lista);
      setEstudiantes(
        est.map((p) => ({
          id: p.idUsuarioEstudiante,
          label: nombreCompleto(p.usuario),
        })),
      );
      setTutores(
        tut.map((p) => ({
          id: p.idUsuarioTutor,
          label: nombreCompleto(p.usuario),
        })),
      );
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  const crear = form.handleSubmit(async (values) => {
    try {
      await supervisaService.crear(values);
      toast.success("Supervisión registrada");
      form.reset({
        idUsuarioEstudiante: 0,
        idUsuarioTutor: 0,
        parentesco: "",
        esPrincipal: false,
      });
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    }
  });

  const confirmarEliminar = async () => {
    if (!eliminar) return;
    setEliminando(true);
    try {
      await supervisaService.eliminar(
        eliminar.idUsuarioEstudiante,
        eliminar.idUsuarioTutor,
      );
      toast.success("Supervisión eliminada");
      setEliminar(null);
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Nueva supervisión</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={crear} className="space-y-4">
            <SupervisaSelect
              label="Estudiante"
              value={form.watch("idUsuarioEstudiante")}
              onChange={(v) => form.setValue("idUsuarioEstudiante", Number(v))}
              options={estudiantes}
            />
            <SupervisaSelect
              label="Tutor"
              value={form.watch("idUsuarioTutor")}
              onChange={(v) => form.setValue("idUsuarioTutor", Number(v))}
              options={tutores}
            />
            <div className="space-y-1.5">
              <Label>Parentesco</Label>
              <Input {...form.register("parentesco")} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...form.register("esPrincipal")} />
              Tutor principal
            </label>
            <Button type="submit">Asignar tutor</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Relaciones tutor ↔ estudiante</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="min-w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Estudiante</th>
                  <th className="px-4 py-3 text-left">Tutor</th>
                  <th className="px-4 py-3 text-left">Parentesco</th>
                  <th className="px-4 py-3 text-left">Principal</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Cargando…
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Sin asignaciones
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={`${item.idUsuarioEstudiante}-${item.idUsuarioTutor}`} className="border-t border-border/70">
                      <td className="px-4 py-3">{item.idUsuarioEstudiante}</td>
                      <td className="px-4 py-3">{item.idUsuarioTutor}</td>
                      <td className="px-4 py-3">{item.parentesco}</td>
                      <td className="px-4 py-3">{item.esPrincipal ? "Sí" : "No"}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setEliminar(item)}
                        >
                          <Trash2 className="size-3.5" />
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!eliminar}
        title="Eliminar supervisión"
        description="¿Confirma eliminar esta relación tutor-estudiante?"
        confirmLabel="Eliminar"
        loading={eliminando}
        onConfirm={() => void confirmarEliminar()}
        onCancel={() => setEliminar(null)}
      />
    </div>
  );
}

function SupervisaSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: number;
  onChange: (value: string) => void;
  options: { id: number; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <select
        className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Seleccione…</option>
        {options.map((op) => (
          <option key={op.id} value={op.id}>
            {op.label}
          </option>
        ))}
      </select>
    </div>
  );
}