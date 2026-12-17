import { TutorPermisosPanelCliente } from "@/features/tutor/components/tutor-permisos-panel-cliente";

export const instant = false;

export default async function TutorPermisosPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorPermisosPanelCliente idParam={idEstudiante} />;
}