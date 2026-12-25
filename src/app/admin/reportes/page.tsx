"use client";

import { useSearchParams } from "next/navigation";

import { AdminReportesPanel } from "@/features/admin/reportes/admin-reportes-panel";

export default function AdminReportesPage() {
  const params = useSearchParams();
  const vista = params.get("vista") ?? undefined;
  return <AdminReportesPanel vista={vista} />;
}