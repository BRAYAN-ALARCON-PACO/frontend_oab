"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TELEFONO_VALIDO } from "@/constants/auth";
import { authService } from "@/services/auth.service";
import { mensajeDesdeApi } from "@/lib/api-error";
import { useAuthStore } from "@/stores/auth.store";

const contactoSchema = z
  .object({
    telefono: z
      .string()
      .trim()
      .regex(TELEFONO_VALIDO, "Teléfono no válido")
      .optional()
      .or(z.literal("")),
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
    { message: "Indique al menos un campo de contacto" },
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

  if (!tutor || !usuario) return null;

  const onSubmit = form.handleSubmit(async (values) => {
    const body: Record<string, string | null> = {};
    if (values.telefono?.trim()) body.telefono = values.telefono.trim();
    if (values.direccion?.trim()) body.direccion = values.direccion.trim();
    if (values.contactoAdicional !== undefined) {
      body.contactoAdicional = values.contactoAdicional.trim()
        ? values.contactoAdicional.trim()
        : null;
    }
    try {
      const data = (await authService.actualizarMiContacto(body)) as {
        usuario: Parameters<typeof setUsuario>[0];
      };
      setUsuario(data.usuario);
      toast.success("Contacto actualizado");
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  });

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="mt-4 space-y-3">
      <p className="text-xs text-muted-foreground">
        Puede actualizar su teléfono y datos de contacto. Los datos oficiales de
        cuenta solo los modifica un administrador.
      </p>
      <Input placeholder="Teléfono" {...form.register("telefono")} />
      <Input placeholder="Dirección" {...form.register("direccion")} />
      <Input
        placeholder="Contacto adicional"
        {...form.register("contactoAdicional")}
      />
      {form.formState.errors.root?.message ? (
        <p className="text-sm text-destructive">
          {form.formState.errors.root.message}
        </p>
      ) : null}
      <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
        Guardar contacto
      </Button>
    </form>
  );
}