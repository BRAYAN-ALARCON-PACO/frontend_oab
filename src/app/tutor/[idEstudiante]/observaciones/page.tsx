import { TutorObservacionesPanelCliente } from "@/features/tutor/components/tutor-observaciones-panel-cliente";

export const instant = false;

export default async function TutorObservacionesPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorObservacionesPanelCliente idParam={idEstudiante} />;
}