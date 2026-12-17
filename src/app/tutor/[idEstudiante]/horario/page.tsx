import { TutorHorarioPanelCliente } from "@/features/tutor/components/tutor-horario-panel-cliente";

export const instant = false;

export default async function TutorHorarioPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorHorarioPanelCliente idParam={idEstudiante} />;
}