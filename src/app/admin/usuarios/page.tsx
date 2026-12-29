export const instant = false;

import { AdminCargoGuard } from "@/features/admin/components/admin-cargo-guard";
import { CARGOS } from "@/features/admin/lib/cargos";
import { UsuariosPanel } from "@/features/admin/usuarios/usuarios-panel";

export default function AdminUsuariosPage() {
  return (
    <AdminCargoGuard cargos={[CARGOS.DIRECCION, CARGOS.SECRETARIA]}>
      <UsuariosPanel />
    </AdminCargoGuard>
  );
}