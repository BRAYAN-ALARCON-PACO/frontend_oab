import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Shield,
  Users,
} from "lucide-react";

export type SeccionDocente = {
  href: string;
  label: string;
  icon: LucideIcon;
  soloAsesor?: boolean;
};

export const SECCIONES_DOCENTE: SeccionDocente[] = [
  { href: "/docente/dashboard", label: "Inicio", icon: LayoutDashboard },
  { href: "/docente/horario", label: "Horario", icon: CalendarDays },
  { href: "/docente/cursos", label: "Mis cursos", icon: BookOpen },
  { href: "/docente/observaciones", label: "Observaciones", icon: MessageSquare },
  { href: "/docente/citaciones", label: "Citaciones", icon: CalendarClock },
  { href: "/docente/comunicados", label: "Comunicados", icon: Megaphone },
  { href: "/docente/alertas", label: "Alertas", icon: AlertTriangle },
  { href: "/docente/permisos", label: "Permisos", icon: FileCheck2 },
  { href: "/docente/consejo", label: "Consejo", icon: ClipboardList },
  {
    href: "/docente/asesoria",
    label: "Asesoría",
    icon: Users,
    soloAsesor: true,
  },
];