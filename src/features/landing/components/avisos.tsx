import { site } from "@/config/site";
import { listarAnunciosPublicos } from "@/features/aviso";

import { AvisosView } from "./avisos-view";

export async function AvisosSection() {
  const { items: anuncios, failed } = await listarAnunciosPublicos();

  return (
    <AvisosView
      anuncios={anuncios}
      eyebrow={site.avisos.eyebrow}
      title={site.avisos.title}
      description={site.avisos.description}
      empty={site.avisos.empty}
      error={failed}
      errorMessage={site.avisos.error}
      categoria={site.avisos.categoria}
    />
  );
}