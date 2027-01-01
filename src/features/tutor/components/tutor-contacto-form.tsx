"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { avisos } from "@/lib/avisos";

import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { mensajes, zTelefonoOpcional } from "@/lib/mensajes-validacion";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useEnvio } from "@/hooks/use-envio";

const contactoSchema = z
  .object({
    telefono: zTelefonoOpcional(),
    direccion: z.string().trim().max(255).optional().or(z.literal("")),
    contactoAdicional: z.string().trim().max(255).optional().or(z.literal("")),
  })
  .refine(
    (data) =>
      Boolean(
        data.telefono?.trim() ||
          data.direccion?.trim() ||
          data.contactoAdicional?.trim(),
      ),
    { message: "Indique al menos un campo de contacto", path: ["telefono"] },
  );

type ContactoValues = z.infer<typeof contactoSchema>;

export function TutorContactoForm() {
  const usuario = useAuthStore((s) => s.usuario);
  const setUsuario = useAuthStore((s) => s.setUsuario);
  const tutor = usuario?.tutor;

  const form = useForm<ContactoValues>({
    resolver: zodResolver(contactoSchema),
    defaultValues: {
      telefono: tutor?.telefono ?? "",
      direccion: tutor?.direccion ?? "",
      contactoAdicional: tutor?.contactoAdicional ?? "",
    },
  });

  const guardarFn = async (values: ContactoValues) => {
    const body: Record<string, string | null> = {};
    if (values.telefono?.trim()) body.telefono = values.telefono.trim();
    if (values.direccion?.trim()) body.direccion = values.direccion.trim();
    if (values.contactoAdicional !== undefined) {
      body.contactoAdicional = values.contactoAdicional.trim()
        ? values.contactoAdicional.trim()
        : null;
    }
    const data = (await authService.actualizarMiContacto(body)) as {
      usuario: Parameters<typeof setUsuario>[0];
    };
    setUsuario(data.usuario);
    avisos.exito("Contacto actualizado");
  };

  const { enviar, enviando, error, limpiarError } = useEnvio(guardarFn);

  if (!tutor || !usuario) return null;

  const onSubmit = form.handleSubmit(
    async (values) => {
      limpiarError();
      try {
        await enviar(values);
      } catch {
        /* error en useEnvio */
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
      <p className="text-xs text-muted-foreground">
        Puede actualizar su teléfono y datos de contacto. Los datos oficiales de
        cuenta solo los modifica un administrador.
      </p>
      {error ? <Aviso variante="error" descripcion={error} /> : null}
      <Campo
        etiqueta="Teléfono"
        opcional
        ayuda={mensajes.telefono}
        error={form.formState.errors.telefono?.message}
      >
        <Input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          {...form.register("telefono")}
        />
      </Campo>
      <Campo etiqueta="Dirección" opcional error={form.formState.errors.direccion?.message}>
        <Input autoComplete="street-address" {...form.register("direccion")} />
      </Campo>
      <Campo
        etiqueta="Contacto adicional"
        opcional
        error={form.formState.errors.contactoAdicional?.message}
      >
        <Textarea {...form.register("contactoAdicional")} />
      </Campo>
      <FormActions
        principal={
          <Button type="submit" loading={enviando} loadingText="Guardando…">
            Guardar contacto
          </Button>
        }
      />
    </form>
  );
}