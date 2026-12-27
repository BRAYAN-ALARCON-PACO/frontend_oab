import { PageHeader } from "@/components/shared/page-header";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  badge,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  className?: string;
}) {
  return (
    <PageHeader
      titulo={title}
      subtitulo={subtitle}
      eyebrow={eyebrow}
      acciones={badge}
      className={className}
    />
  );
}