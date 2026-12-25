import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  FileUp,
  History,
  LayoutDashboard,
  MessageSquare,
  Shield,
  UserCircle,
  Users,
  Brain,
} from "lucide-react";

import type { Cargo } from "@/features/admin/lib/cargos";
import { CARGOS } from "@/features/admin/lib/cargos";

export type SeccionAdmin = {
  href: string;
  label: string;
  icon: LucideIcon;
  cargos?: Cargo[];
  usaContexto?: boolean;
  soloLectura?: boolean;
};

export const SECCIONES_ADMIN: SeccionAdmin[] = [
  { href: "/admin/dashboard", label: "Inicio", icon: LayoutDashboard },
  {
    href: "/admin/notificaciones",
    label: "Notificaciones",
    icon: Bell,
  },
  {
    href: "/admin/usuarios",
    label: "Usuarios",
    icon: Users,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/importacion",
    label: "Carga masiva",
    icon: FileUp,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/roles",
    label: "Roles",
    icon: Shield,
    cargos: [CARGOS.DIRECCION],
  },
  {
    href: "/admin/supervision",
    label: "Supervisión",
    icon: BookOpen,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/consejo",
    label: "Consejo",
    icon: ClipboardList,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/academico",
    label: "Académico",
    icon: BookOpen,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
    usaContexto: true,
  },
  {
    href: "/admin/asistencia",
    label: "Asistencia ingreso",
    icon: CalendarCheck,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
    usaContexto: true,
  },
  {
    href: "/admin/permisos",
    label: "Permisos",
    icon: Shield,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/comunicacion",
    label: "Comunicación",
    icon: MessageSquare,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
  },
  {
    href: "/admin/reportes",
    label: "Reportes",
    icon: BarChart3,
    cargos: [CARGOS.DIRECCION, CARGOS.SECRETARIA],
    usaContexto: true,
  },
  {
    href: "/admin/auditoria",
    label: "Auditoría",
    icon: History,
    cargos: [CARGOS.DIRECCION],
  },
];

export const SECCIONES_ADMIN_NAV = [
  ...SECCIONES_ADMIN,
  { href: "/admin/perfil", label: "Mi perfil", icon: UserCircle },
] as const;