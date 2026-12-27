import { redirect } from "next/navigation";

export default async function DocenteEstudiantesRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") q.set(key, value);
    else if (Array.isArray(value) && value[0]) q.set(key, value[0]);
  }
  if (!q.has("vista")) q.set("vista", "estudiantes");
  const qs = q.toString();
  redirect(qs ? `/docente/cursos?${qs}` : "/docente/cursos?vista=estudiantes");
}