import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { AuditoriaPanel } from "@/features/admin/auditoria/auditoria-panel";
import { CARGOS } from "@/features/admin/lib/cargos";

export default function Page() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION]}>
      <AuditoriaPanel />
    </AdminCargoGuard>
  );
}