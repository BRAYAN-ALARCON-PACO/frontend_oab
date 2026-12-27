# Migración PageHeader (Fase 4)

## Hecho de forma transversal

- `SectionHeader`, `DocenteSectionHeader` y `EstudiantePageHero` delegan en `PageHeader` (un `h1` por uso).
- `PanelShell` expone solo un `h1` en `sr-only`; el título visible va en el contenido de cada pantalla.
- Estados compartidos: `EstadoCarga`, `EstadoVacio`, `EstadoError`.

## Excluidas (auth / público)

- `src/app/(public)/page.tsx`
- `src/app/login/**`
- `src/app/cambiar-password/**`

## Pendientes opcionales (sin bloqueo de compuertas)

- Sustituir banners locales (`ViendoEstudianteBanner`) donde dupliquen el selector de topbar.
- Paneles que aún no usan `EstadoCarga` / `EstadoVacio` / `EstadoError` de forma sistemática (migración gradual en iteraciones).