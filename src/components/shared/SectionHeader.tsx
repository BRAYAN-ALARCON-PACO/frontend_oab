import { PageHeader } from "@/components/shared/page-header";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  filtros,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  filtros?: React.ReactNode;
  className?: string;
}) {
  return (
    <PageHeader
      titulo={title}
      subtitulo={subtitle}
      eyebrow={eyebrow}
      acciones={badge}
      filtros={filtros}
      className={className}
    />
  );
}