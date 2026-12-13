import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-fondo px-4 py-24 text-center">
      <BrandLogo size="md" />
      <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-marino-700 uppercase">
        Error 404
      </p>
      <h1 className="font-display mt-2 max-w-md text-3xl font-bold text-marino-950 dark:text-foreground">
        {site.notFound.title}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-marino-800/80">
        {site.notFound.body}
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link href="/">{site.notFound.home}</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href={site.loginHref}>{site.notFound.login}</Link>
        </Button>
      </div>
    </main>
  );
}
