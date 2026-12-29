export const instant = false;

import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { AdminPermisosPanel } from "@/features/admin/permisos/admin-permisos-panel";
import { CARGOS } from "@/features/admin/lib/cargos";

export default function Page() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION, CARGOS.SECRETARIA]}>
      <AdminPermisosPanel />
    </AdminCargoGuard>
  );
}