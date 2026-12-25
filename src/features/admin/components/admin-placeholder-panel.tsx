"use client";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Card, CardContent } from "@/components/ui/card";

export function AdminPlaceholderPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      <SectionHeader title={title} subtitle={subtitle} />
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          {children ?? "Módulo conectado al backend; amplíe vistas según necesidad operativa."}
        </CardContent>
      </Card>
    </div>
  );
}