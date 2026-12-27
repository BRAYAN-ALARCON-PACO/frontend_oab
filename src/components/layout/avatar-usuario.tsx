"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { UsuarioPublico } from "@/types/auth";

const TAMANOS = {
  sm: { root: "size-8", text: "text-[11px]" },
  md: { root: "size-10", text: "text-xs" },
  lg: { root: "size-12", text: "text-sm" },
} as const;

/** Paleta cerrada; índice = idUsuario % length */
const PALETA_AVATAR = [
  {
    fallback:
      "bg-gradient-to-br from-celeste-400 to-sky-600 text-marino-950 shadow-[0_0_14px_-4px_rgba(56,189,248,0.65)]",
  },
  {
    fallback:
      "bg-gradient-to-br from-sky-500 to-marino-800 text-white shadow-[0_0_14px_-4px_rgba(14,165,233,0.5)]",
  },
  {
    fallback:
      "bg-gradient-to-br from-marino-700 to-marino-950 text-celeste-100 shadow-[0_0_14px_-4px_rgba(15,42,94,0.55)]",
  },
  {
    fallback:
      "bg-gradient-to-br from-indigo-400 to-indigo-700 text-white shadow-[0_0_14px_-4px_rgba(99,102,241,0.5)]",
  },
  {
    fallback:
      "bg-gradient-to-br from-violet-400 to-violet-700 text-white shadow-[0_0_14px_-4px_rgba(139,92,246,0.45)]",
  },
  {
    fallback:
      "bg-gradient-to-br from-teal-400 to-teal-700 text-marino-950 shadow-[0_0_14px_-4px_rgba(45,212,191,0.5)]",
  },
] as const;

export function inicialesUsuario(
  usuario: Pick<UsuarioPublico, "nombre" | "paterno">,
): string {
  const n = usuario.nombre?.trim().charAt(0) ?? "";
  const p = usuario.paterno?.trim().charAt(0) ?? "";
  const joined = `${n}${p}`.toUpperCase();
  return joined || "?";
}

function paletaParaId(idUsuario: number) {
  const idx =
    ((idUsuario % PALETA_AVATAR.length) + PALETA_AVATAR.length) %
    PALETA_AVATAR.length;
  return PALETA_AVATAR[idx];
}

type Props = {
  usuario: Pick<UsuarioPublico, "idUsuario" | "nombre" | "paterno">;
  size?: keyof typeof TAMANOS;
  src?: string;
  soloDecorativo?: boolean;
  className?: string;
};

export function AvatarUsuario({
  usuario,
  size = "md",
  src,
  soloDecorativo = false,
  className,
}: Props) {
  const tam = TAMANOS[size];
  const paleta = paletaParaId(usuario.idUsuario);
  const iniciales = inicialesUsuario(usuario);

  return (
    <Avatar
      className={cn(tam.root, "ring-1 ring-white/20", className)}
      aria-hidden={soloDecorativo ? true : undefined}
    >
      {src ? (
        <AvatarImage src={src} alt="" />
      ) : null}
      <AvatarFallback
        className={cn(tam.text, paleta.fallback)}
        delayMs={src ? 600 : 0}
      >
        {iniciales}
      </AvatarFallback>
    </Avatar>
  );
}