"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MenuIcon } from "lucide-react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeControls } from "@/components/layout/theme-controls";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [compact, setCompact] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setCompact(scrollY > 20);
      setProgress(max > 0 ? Math.min(scrollY / max, 1) : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className="h-1 origin-left bg-celeste-400"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />
      <div
        className={cn(
          "transition-[background-color,box-shadow,backdrop-filter,border-color] duration-300",
          compact
            ? "border-b border-marino-950/10 bg-card/92 shadow-[var(--shadow-card)] backdrop-blur-xl dark:border-celeste-400/12 dark:bg-[#060a12]/94"
            : "border-b border-white/10 bg-marino-950/25 backdrop-blur-md",
        )}
      >
        <div
          className={cn(
            "page-wrap flex items-center justify-between gap-4 transition-[padding] duration-300",
            compact ? "py-3" : "py-5 lg:py-6",
          )}
        >
          <Link
            href="#inicio"
            className="flex min-w-0 items-center gap-3 rounded-2xl focus-visible:ring-2 focus-visible:ring-celeste-400"
          >
            <BrandLogo
              size={compact ? "sm" : "md"}
              priority
              className="shadow-[var(--shadow-float)] ring-2 ring-white/90"
            />
            <span className="min-w-0">
              <span
                className={cn(
                  "block truncate font-display text-base font-bold tracking-tight sm:text-lg lg:text-xl",
                  compact ? "text-marino-950 dark:text-foreground" : "text-white",
                )}
              >
                {site.shortName}
              </span>
              <span
                className={cn(
                  "hidden truncate text-xs font-medium sm:block sm:text-sm",
                  compact ? "text-marino-800/70 dark:text-muted-foreground" : "text-white/70",
                )}
              >
                El Alto · Puerto Camacho
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Secciones">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2.5 text-[15px] font-semibold transition-colors lg:px-4 lg:text-base",
                  compact
                    ? "text-marino-800 hover:bg-marino-950/5 hover:text-marino-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
                    : "text-white/90 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeControls size={compact ? "panel" : "hero"} />
            <Button
              asChild
              size="lg"
              variant={compact ? "default" : "celeste"}
              className="hidden shadow-sm md:inline-flex"
            >
              <Link href={site.loginHref}>Ingresar al portal</Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant={compact ? "secondary" : "outline"}
                  className="size-11 lg:hidden"
                  aria-label="Abrir menú"
                >
                  <MenuIcon />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-card">
                <SheetHeader>
                  <SheetTitle>Menú</SheetTitle>
                  <SheetDescription>
                    Navega por la página de inicio o ingresa al portal.
                  </SheetDescription>
                </SheetHeader>
                <nav className="flex flex-col gap-1 px-4" aria-label="Secciones móviles">
                  {site.nav.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-3.5 text-lg font-semibold text-foreground hover:bg-fondo"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="p-4">
                  <Button asChild className="w-full" size="lg">
                    <Link href={site.loginHref} onClick={() => setOpen(false)}>
                      Ingresar al portal
                    </Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}