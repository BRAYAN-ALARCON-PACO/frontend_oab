import { redirect } from "next/navigation";

export default function DocenteActividadesRedirect() {
  redirect("/docente/cursos?vista=portada");
}