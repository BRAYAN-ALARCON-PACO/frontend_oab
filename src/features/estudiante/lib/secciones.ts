import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Compass,
  UserCircle,
} from "lucide-react";

export type SeccionEstudiante = {
  href: string;
  label: string;
  icon: LucideIcon;
  descripcion?: string;
};

export const SECCIONES_ESTUDIANTE: SeccionEstudiante[] = [
  {
    href: "/estudiante/dashboard",
    label: "Inicio",
    icon: LayoutDashboard,
    descripcion: "Resumen de tu rendimiento",
  },
  {
    href: "/estudiante/notas",
    label: "Notas",
    icon: ClipboardList,
    descripcion: "Evaluaciones y actividades",
  },
  {
    href: "/estudiante/asistencia",
    label: "Asistencia",
    icon: CalendarDays,
    descripcion: "Registro diario",
  },
  {
    href: "/estudiante/observaciones",
    label: "Observaciones",
    icon: MessageSquare,
    descripcion: "Conducta y seguimiento",
  },
  {
    href: "/estudiante/alertas",
    label: "Alertas",
    icon: AlertTriangle,
    descripcion: "Rendimiento académico",
  },
  {
    href: "/estudiante/comunicados",
    label: "Comunicados",
    icon: Megaphone,
    descripcion: "Avisos del curso",
  },
  {
    href: "/estudiante/horario",
    label: "Horario",
    icon: CalendarDays,
    descripcion: "Clases de la semana",
  },
  {
    href: "/estudiante/citaciones",
    label: "Citaciones",
    icon: CalendarClock,
    descripcion: "Citas con docentes",
  },
  {
    href: "/estudiante/orientacion",
    label: "Orientación",
    icon: Compass,
    descripcion: "Perfil vocacional y carreras",
  },
];

export const SECCION_PERFIL_ESTUDIANTE: SeccionEstudiante = {
  href: "/estudiante/perfil",
  label: "Mi perfil",
  icon: UserCircle,
};