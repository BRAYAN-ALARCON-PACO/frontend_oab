import { ConsejoAdminPanel } from "@/features/admin/consejo/consejo-admin-panel";

export default function AdminConsejoPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Consejo de docentes</h2>
      <ConsejoAdminPanel />
    </div>
  );
}