export const ROLES = {
  ADMINISTRADOR: "administrador",
  DOCENTE: "docente",
  ESTUDIANTE: "estudiante",
  TUTOR: "tutor",
  PSICOLOGO: "psicologo",
} as const;

export type NombreRol = (typeof ROLES)[keyof typeof ROLES];

export const ROLES_OPCIONES = [
  { value: ROLES.ADMINISTRADOR, label: "Administrador" },
  { value: ROLES.DOCENTE, label: "Docente" },
  { value: ROLES.ESTUDIANTE, label: "Estudiante" },
  { value: ROLES.TUTOR, label: "Tutor" },
  { value: ROLES.PSICOLOGO, label: "Psicólogo" },
] as const;

export const ROLES_SISTEMA: readonly NombreRol[] = [
  ROLES.ADMINISTRADOR,
  ROLES.DOCENTE,
  ROLES.ESTUDIANTE,
  ROLES.TUTOR,
  ROLES.PSICOLOGO,
];

export function normalizarNombreRol(
  nombre: string | undefined | null,
): NombreRol | null {
  if (!nombre) return null;
  const key = nombre.trim().toLowerCase();
  const valores = Object.values(ROLES) as string[];
  return valores.includes(key) ? (key as NombreRol) : null;
}

export function esRolSistema(nombre: string): boolean {
  return ROLES_SISTEMA.includes(normalizarNombreRol(nombre) as NombreRol);
}
