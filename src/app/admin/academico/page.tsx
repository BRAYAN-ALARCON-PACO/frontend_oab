import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { AdminAcademicoHub } from "@/features/admin/academico/admin-academico-hub";
import { CARGOS } from "@/features/admin/lib/cargos";

export default function Page() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION, CARGOS.SECRETARIA]}>
      <AdminAcademicoHub />
    </AdminCargoGuard>
  );
}