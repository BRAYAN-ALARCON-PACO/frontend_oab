import { TutorAsistenciaPanelCliente } from "@/features/tutor/components/tutor-asistencia-panel-cliente";

export const instant = false;

export default async function TutorAsistenciaPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorAsistenciaPanelCliente idParam={idEstudiante} />;
}