import { AdminAsistenciaPanel } from "@/features/admin/asistencia/admin-asistencia-panel";
import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { CARGOS } from "@/features/admin/lib/cargos";

export default function Page() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION, CARGOS.SECRETARIA]}>
      <AdminAsistenciaPanel />
    </AdminCargoGuard>
  );
}