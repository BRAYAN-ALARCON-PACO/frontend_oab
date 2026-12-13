import { site } from "@/config/site";
import { listarTrimestresPublicos } from "@/features/estructura";

import { CalendarView } from "./calendar-view";

export async function CalendarSection() {
  const { items: trimestres, failed } = await listarTrimestresPublicos();
  const gestion =
    trimestres[0]?.fechaIni.slice(0, 4) ?? String(new Date().getFullYear());

  return (
    <CalendarView
      trimestres={trimestres}
      eyebrow={`Gestión ${gestion}`}
      title={site.calendar.title}
      description={site.calendar.description}
      footnote={failed ? site.calendar.error : site.calendar.footnote}
      empty={site.calendar.empty}
      error={failed}
    />
  );
}