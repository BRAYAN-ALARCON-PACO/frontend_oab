import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { ImportacionPanel } from "@/features/admin/importacion/importacion-panel";
import { CARGOS } from "@/features/admin/lib/cargos";

export default function Page() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION, CARGOS.SECRETARIA]}>
      <ImportacionPanel />
    </AdminCargoGuard>
  );
}