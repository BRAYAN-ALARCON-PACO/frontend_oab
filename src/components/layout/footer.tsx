import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="bg-marino-950 text-white">
      <div className="page-wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <p className="font-display text-sm font-bold">{site.shortName}</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {site.footer.blurb}
          </p>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-celeste-300">Enlaces</p>
          <ul className="mt-3 space-y-2 text-sm">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/75 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={site.loginHref} className="text-white/75 hover:text-white">
                Ingresar
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-celeste-300">Contacto</p>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li>{site.contact.address}</li>
            <li>Tel. {site.contact.phone}</li>
            <li>{site.contact.email}</li>
            <li>{site.contact.hours}</li>
          </ul>
        </div>

        <div>
          <p className="font-display text-sm font-semibold text-celeste-300">Redes</p>
          <ul className="mt-3 space-y-2 text-sm">
            {site.social.map((item) => (
              <li key={item.id} className="text-white/75">
                {item.confirmed && item.href ? (
                  <a href={item.href} className="hover:text-white">
                    {item.label}
                  </a>
                ) : (
                  <span>
                    {item.label} <span className="text-white/45">[por confirmar]</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-wrap flex flex-col gap-2 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {site.footer.copyrightName}. El Alto, Bolivia.
          </p>
          <p>{site.motto}.</p>
        </div>
      </div>
    </footer>
  );
}
