import { notFound, redirect } from "next/navigation";

import { TutorEstudianteScope } from "@/features/tutor/components/tutor-estudiante-scope";
import { parseIdEstudianteRuta } from "@/features/tutor/lib/parse-id-estudiante";
import { fetchEstudianteSupervisadoServidor } from "@/features/tutor/lib/server-fetch-estudiante";
import { RUTAS_AUTH } from "@/lib/auth-routing";

/** Permite hooks de navegación en el árbol cliente durante el prerender. */
export const instant = false;

export default async function TutorEstudianteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ idEstudiante: string }>;
}) {
  const { idEstudiante: rawId } = await params;
  const idEstudiante = parseIdEstudianteRuta(rawId);
  if (!idEstudiante) {
    notFound();
  }

  const resultado = await fetchEstudianteSupervisadoServidor(idEstudiante);

  if (!resultado.ok) {
    if (resultado.status === 401) {
      redirect(RUTAS_AUTH.login);
    }
    if (resultado.status === 403 || resultado.status === 404) {
      redirect(`/tutor/restablecer-acceso?desde=${idEstudiante}`);
    }
    redirect("/tutor");
  }

  return (
    <TutorEstudianteScope estudiante={resultado.estudiante}>
      {children}
    </TutorEstudianteScope>
  );
}