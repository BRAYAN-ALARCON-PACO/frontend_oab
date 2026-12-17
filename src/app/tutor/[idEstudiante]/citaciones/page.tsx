import { TutorCitacionesPanelCliente } from "@/features/tutor/components/tutor-citaciones-panel-cliente";

export const instant = false;

export default async function TutorCitacionesPage({
  params,
}: {
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante } = await params;
  return <TutorCitacionesPanelCliente idParam={idEstudiante} />;
}