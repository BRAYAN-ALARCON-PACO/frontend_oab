import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { CARGOS } from "@/features/admin/lib/cargos";
import { RolesPanel } from "@/features/admin/roles/roles-panel";

export default function AdminRolesPage() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION]}>
      <RolesPanel />
    </AdminCargoGuard>
  );
}