import { redirect } from "next/navigation";

export default function DocenteNotasRedirect() {
  redirect("/docente/cursos?vista=portada");
}