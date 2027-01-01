"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { avisos } from "@/lib/avisos";

import { AvatarUsuario } from "@/components/layout/avatar-usuario";
import {
  DataTable,
  type AccionTabla,
  type ColumnaTabla,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { SelectCampo } from "@/components/shared/select-campo";
import { Button } from "@/components/ui/button";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useEnvio } from "@/hooks/use-envio";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { nombreCompleto } from "@/lib/usuario-display";
import { crearSupervisaSchema, type CrearSupervisaFormValues } from "@/schemas/supervisa.schema";
import { perfilService } from "@/services/usuario.service";
import { supervisaService } from "@/services/supervisa.service";
import type { UsuarioPublico } from "@/types/auth";
import type { Supervisa } from "@/types/usuario";

function CeldaUsuario({ usuario }: { usuario?: UsuarioPublico }) {
  if (!usuario) {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <div className="flex items-center gap-3">
      <AvatarUsuario usuario={usuario} size="sm" />
      <div className="min-w-0">
        <div className="font-medium">{nombreCompleto(usuario)}</div>
        <div className="text-xs text-muted-foreground">@{usuario.username}</div>
      </div>
    </div>
  );
}

export function SupervisionPanel() {
  const [items, setItems] = useState<Supervisa[]>([]);
  const [estudiantes, setEstudiantes] = useState<{ id: number; label: string }[]>([]);
  const [tutores, setTutores] = useState<{ id: number; label: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorForm, setErrorForm] = useState<string | null>(null);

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
      avisos.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  const registrarSupervision = async (values: CrearSupervisaFormValues) => {
    await supervisaService.crear(values);
    avisos.exito("Supervisión registrada");
    form.reset({
      idUsuarioEstudiante: 0,
      idUsuarioTutor: 0,
      parentesco: "",
      esPrincipal: false,
    });
    await cargar();
  };

  const { enviar, enviando, error, limpiarError } = useEnvio(registrarSupervision);

  const crear = form.handleSubmit(
    async (values) => {
      setErrorForm(null);
      limpiarError();
      try {
        await enviar(values);
      } catch (e) {
        setErrorForm(mensajeDesdeAxios(e));
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

  const eliminarItem = async (item: Supervisa) => {
    try {
      await supervisaService.eliminar(
        item.idUsuarioEstudiante,
        item.idUsuarioTutor,
      );
      avisos.exito("Supervisión eliminada");
      await cargar();
    } catch (error) {
      avisos.error(mensajeDesdeAxios(error));
    }
  };

  const columnas = useMemo((): ColumnaTabla<Supervisa>[] => {
    return [
      {
        id: "estudiante",
        encabezado: "Estudiante",
        principal: true,
        ordenable: true,
        valorOrden: (item) =>
          item.estudiante ? nombreCompleto(item.estudiante) : String(item.idUsuarioEstudiante),
        celda: (item) => <CeldaUsuario usuario={item.estudiante} />,
      },
      {
        id: "tutor",
        encabezado: "Tutor",
        ordenable: true,
        valorOrden: (item) =>
          item.tutor ? nombreCompleto(item.tutor) : String(item.idUsuarioTutor),
        celda: (item) => <CeldaUsuario usuario={item.tutor} />,
      },
      {
        id: "parentesco",
        encabezado: "Parentesco",
        ordenable: true,
        valorOrden: (item) => item.parentesco,
        celda: (item) => item.parentesco,
      },
      {
        id: "principal",
        encabezado: "Principal",
        ordenable: true,
        valorOrden: (item) => item.esPrincipal,
        celda: (item) => (item.esPrincipal ? "Sí" : "No"),
      },
    ];
  }, []);

  const acciones = (item: Supervisa): AccionTabla<Supervisa>[] => [
    {
      id: "eliminar",
      etiqueta: "Eliminar",
      icono: Trash2,
      destructiva: true,
      confirm: {
        titulo: "Eliminar supervisión",
        descripcion: "¿Confirma eliminar esta relación tutor-estudiante?",
        confirmLabel: "Eliminar",
      },
      onClick: () => void eliminarItem(item),
    },
  ];

  const idEst = form.watch("idUsuarioEstudiante");
  const idTut = form.watch("idUsuarioTutor");

  return (
    <PaginaAjustada>
      <PageHeader
        className="shrink-0"
        titulo="Supervisión tutor ↔ estudiante"
        subtitulo="Asigna tutores a estudiantes y administra las relaciones existentes."
      />
      <Card className="shrink-0">
        <CardHeader>
          <CardTitle>Nueva supervisión</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={crear} className="space-y-4" noValidate>
            {errorForm ?? error ? (
              <Aviso variante="error" descripcion={errorForm ?? error ?? ""} />
            ) : null}
            <Campo
              etiqueta="Estudiante"
              requerido
              error={form.formState.errors.idUsuarioEstudiante?.message}
            >
              <SelectCampo
                value={idEst ? String(idEst) : ""}
                onChange={(e) =>
                  form.setValue("idUsuarioEstudiante", Number(e.target.value), {
                    shouldValidate: true,
                  })
                }
                options={[
                  { value: "", label: "Seleccione…" },
                  ...estudiantes.map((op) => ({
                    value: String(op.id),
                    label: op.label,
                  })),
                ]}
              />
            </Campo>
            <Campo
              etiqueta="Tutor"
              requerido
              error={form.formState.errors.idUsuarioTutor?.message}
            >
              <SelectCampo
                value={idTut ? String(idTut) : ""}
                onChange={(e) =>
                  form.setValue("idUsuarioTutor", Number(e.target.value), {
                    shouldValidate: true,
                  })
                }
                options={[
                  { value: "", label: "Seleccione…" },
                  ...tutores.map((op) => ({
                    value: String(op.id),
                    label: op.label,
                  })),
                ]}
              />
            </Campo>
            <Campo
              etiqueta="Parentesco"
              requerido
              error={form.formState.errors.parentesco?.message}
            >
              <Input {...form.register("parentesco")} />
            </Campo>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" {...form.register("esPrincipal")} />
              Tutor principal
            </label>
            <FormActions
              principal={
                <Button type="submit" loading={enviando} loadingText="Asignando…">
                  Asignar tutor
                </Button>
              }
            />
          </form>
        </CardContent>
      </Card>

      <DataTable
        ajustada
        className="min-h-0 flex-1 flex flex-col"
        columnas={columnas}
        datos={items}
        clave={(item) => `${item.idUsuarioEstudiante}-${item.idUsuarioTutor}`}
        cargando={loading}
        sinPaginacion
        etiquetaFilas="asignaciones"
        vacio={{
          titulo: "Sin asignaciones",
          descripcion: "Registra la primera relación con el formulario de arriba.",
        }}
        acciones={acciones}
      />
    </PaginaAjustada>
  );
}