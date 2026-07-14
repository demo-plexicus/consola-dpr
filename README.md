# Consola DPR V2

Reconstrucción frontend de la consola tipo TrustScout tomando como fuente funcional real el proyecto original de Replit. La base mantiene el mapa visible del producto: Dashboard, Evaluados, Enrollments, Templates, Reclutamiento Inteligente, Credencialización, Facturación, Analítica, Usuarios, Login y Onboarding.

No incluye backend Node, Express, Drizzle ni estructura `client/server/shared`.

## Cómo correrlo

```bash
npm install
npm run dev
```

Build de producción:

```bash
npm run build
npm run preview
```

Scripts portables:

```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

## Acceso mock

- Login demo:
  - CURP: `HEPP890312MDFRRR01`
  - UPIN: `240681`
- Onboarding demo:
  - `/onboarding/invite-sofia-2403`

## Estructura

```text
src/
  app/                  Estado global, shell y router
  components/
    layout/             Sidebar, topbar y page shell
    ui/                 Botones, cards, tabs, inputs y badges
    charts/             Leyendas y piezas de gráfica
    shared/             Encabezados y bloques reutilizables
  features/
    dashboard/          KPIs, actividad reciente, alertas y quick actions
    evaluados/          Directorio y perfil detallado por tabs
    enrollments/        Listado y creación de enrollments
    templates/          Templates de procesos y áreas/subáreas
    recruitment/        Heatmap, proximity, ranking y work locations
    credentialing/      Colaboradores, templates, emisión física y auditoría
    billing/            Período actual, breakdown, histórico y pricing
    analytics/
      general/          Analítica General
      dpr/              Analítica DPR
      erc/              Analítica ERC
      shared/           Navegación y toolbar del módulo
    users/              Listado, perfil, permisos, estado y UPIN
    auth/               Login
    onboarding/         Verify y set password
    not-found/          Fallback 404
  hooks/                Navegación y estado de UI
  lib/                  Utilidades y formateadores
  mock/                 Dataset estable y coherente
  routes/               Definición de rutas
  styles/               Tema global
  App.tsx
  main.tsx
```

## Rutas principales

- `/`
- `/login`
- `/evaluados`
- `/evaluados/:id`
- `/enrollments`
- `/enrollments/new`
- `/templates`
- `/recruitment`
- `/credentialing`
- `/billing`
- `/analytics`
- `/analytics/general`
- `/analytics/dpr`
- `/analytics/erc`
- `/users`
- `/users/:id`
- `/onboarding/:token`
- `/onboarding/:token/password`

## Cómo extender módulos

1. Mantén la navegación principal en [`/Users/christianvml/Documents/New project/Consola_DPR_V2/src/routes/route-config.ts`](/Users/christianvml/Documents/New project/Consola_DPR_V2/src/routes/route-config.ts).
2. Agrega mock, tipos y componentes dentro del feature correspondiente, no en la raíz.
3. Si un módulo crece, divídelo en `components/`, `hooks/`, `services/` o `mock/` dentro de su propia carpeta.
4. Evita volver a mezclar UI, datos y navegación en un solo archivo.

## Cómo conectar backend después

1. Reemplaza el dataset de [`/Users/christianvml/Documents/New project/Consola_DPR_V2/src/mock/console-data.ts`](/Users/christianvml/Documents/New project/Consola_DPR_V2/src/mock/console-data.ts) y los `mock/` por feature por servicios reales.
2. Conserva las formas de datos actuales para no reescribir la UI.
3. Añade servicios y hooks por módulo, por ejemplo `features/evaluados/services` o `features/users/hooks`.
4. Mantén el backend como proyecto separado y tipa contratos entre frontend y backend.
