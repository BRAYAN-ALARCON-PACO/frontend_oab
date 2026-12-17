import { TutorComunicadosPanelCliente } from "@/features/tutor/components/tutor-comunicados-panel-cliente";

export const instant = false;

export default async function TutorComunicadosPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorComunicadosPanelCliente idParam={idEstudiante} />;
}