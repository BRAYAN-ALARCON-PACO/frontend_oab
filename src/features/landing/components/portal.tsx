"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { Reveal } from "@/components/ui/motion/reveal";
import { site, type PortalRole } from "@/config/site";
import { cn } from "@/lib/utils";

import { SectionHeading } from "./section-heading";

function RoleMockup({ role }: { role: PortalRole }) {
  if (role.id === "tutor") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-2xl bg-fondo px-4 py-3">
          <div>
            <p className="text-xs text-marino-800/70">Estudiante</p>
            <p className="font-display font-semibold text-marino-950">4.º de primaria · A</p>
          </div>
          <span className="rounded-full bg-celeste-400/20 px-2.5 py-1 text-xs font-semibold text-marino-900">
            Mañana
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-marino-950/8 p-3">
            <p className="text-[11px] text-marino-800/70">Promedio</p>
            <p className="font-display text-2xl font-bold text-marino-950">78</p>
          </div>
          <div className="rounded-2xl border border-marino-950/8 p-3">
            <p className="text-[11px] text-marino-800/70">Asistencia</p>
            <p className="font-display text-2xl font-bold text-marino-950">96%</p>
          </div>
        </div>
        <div className="rounded-2xl bg-marino-950 px-4 py-3 text-white">
          <p className="text-xs text-celeste-300">Citación</p>
          <p className="text-sm font-medium">Reunión de tutores · jueves 16:00</p>
        </div>
      </div>
    );
  }

  if (role.id === "docente") {
    return (
      <div className="space-y-2">
        {["Presente 24", "Retraso 2", "Falta 1"].map((row, index) => (
          <div
            key={row}
            className="flex items-center justify-between rounded-2xl border border-marino-950/8 px-4 py-3"
          >
            <span className="text-sm font-medium text-marino-950">{row}</span>
            <span
              className={cn(
                "h-2 w-24 overflow-hidden rounded-full bg-fondo",
              )}
            >
              <span
                className="block h-full rounded-full bg-celeste-400"
                style={{ width: `${[86, 12, 6][index]}%` }}
              />
            </span>
          </div>
        ))}
        <p className="rounded-2xl bg-fondo px-4 py-3 text-sm text-marino-800/80">
          Alerta: 3 estudiantes bajo 51 en Matemática.
        </p>
      </div>
    );
  }

  if (role.id === "estudiante") {
    return (
      <div className="space-y-3">
        {[
          ["Lengua", "82"],
          ["Matemática", "74"],
          ["Ciencias", "88"],
        ].map(([materia, nota]) => (
          <div
            key={materia}
            className="flex items-center justify-between rounded-2xl bg-fondo px-4 py-3"
          >
            <span className="text-sm font-medium text-marino-950">{materia}</span>
            <span className="font-display text-lg font-bold text-marino-900">{nota}</span>
          </div>
        ))}
        <p className="text-xs text-marino-800/70">
          En sexto verás aquí el test y el informe vocacional aprobado.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        ["Inscritos", "1 318"],
        ["Avisos", "12"],
        ["Permisos", "7"],
        ["Informes", "18"],
      ].map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-marino-950/8 p-4">
          <p className="text-[11px] text-marino-800/70">{label}</p>
          <p className="font-display text-xl font-bold text-marino-950">{value}</p>
        </div>
      ))}
    </div>
  );
}

export function PortalSection() {
  const [activeId, setActiveId] = useState<(typeof site.portal.roles)[number]["id"]>(
    site.portal.roles[0].id,
  );
  const active = site.portal.roles.find((role) => role.id === activeId) ?? site.portal.roles[0];

  return (
    <section id="portal" aria-labelledby="portal-titulo" className="bg-fondo py-20 sm:py-24">
      <div className="page-wrap">
        <Reveal>
          <SectionHeading
            titleId="portal-titulo"
            eyebrow={site.portal.eyebrow}
            title={site.portal.title}
            description={site.portal.description}
          />
        </Reveal>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div
              role="tablist"
              aria-label="Roles del portal"
              className="relative flex flex-wrap gap-2"
            >
              {site.portal.roles.map((role) => {
                const selected = role.id === active.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    id={`tab-${role.id}`}
                    aria-controls={`panel-${role.id}`}
                    onClick={() => setActiveId(role.id)}
                    className={cn(
                      "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                      selected
                        ? "text-marino-950 dark:text-white"
                        : "text-marino-800/70 hover:text-marino-950 dark:text-slate-300 dark:hover:text-white",
                    )}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="portal-tab"
                        className="absolute inset-0 rounded-full bg-card shadow-sm ring-1 ring-marino-950/8 dark:ring-white/12"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <span className="relative z-10">{role.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                role="tabpanel"
                id={`panel-${active.id}`}
                aria-labelledby={`tab-${active.id}`}
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-6"
              >
                <p className="text-base font-medium text-marino-950">{active.summary}</p>
                <ul className="mt-4 space-y-2">
                  {active.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-2 text-sm leading-relaxed text-marino-800/85"
                    >
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-celeste-400" />
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28 }}
              className="rounded-[1.75rem] bg-card p-4 shadow-[var(--shadow-card)] ring-1 ring-marino-950/8 sm:p-6 dark:ring-white/10"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-celeste-500 uppercase">
                    {active.mockupEyebrow}
                  </p>
                  <p className="font-display text-lg font-bold text-marino-950">
                    {active.mockupTitle}
                  </p>
                </div>
                <span className="size-2.5 rounded-full bg-celeste-400" aria-hidden />
              </div>
              <RoleMockup role={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
