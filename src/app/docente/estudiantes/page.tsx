import { redirect } from "next/navigation";

export default function DocenteEstudiantesRedirect() {
  redirect("/docente/cursos?vista=portada");
}