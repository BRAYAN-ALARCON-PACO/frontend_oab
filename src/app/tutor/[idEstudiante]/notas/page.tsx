import { TutorNotasPanelCliente } from "@/features/tutor/components/tutor-notas-panel-cliente";

export const instant = false;

export default async function TutorNotasPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorNotasPanelCliente idParam={idEstudiante} />;
}