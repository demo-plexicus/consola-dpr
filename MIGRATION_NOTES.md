# Migration Notes

## Fuente funcional usada

La referencia funcional principal fue el proyecto original de Replit contenido en `Asset-Manager (2).zip`, especialmente:

- `client/src/App.tsx`
- `client/src/components/app-sidebar.tsx`
- `client/src/pages/dashboard.tsx`
- `client/src/pages/evaluados/*`
- `client/src/pages/enrollments/*`
- `client/src/pages/templates/list.tsx`
- `client/src/pages/recruitment/index.tsx`
- `client/src/pages/credentialing/index.tsx`
- `client/src/pages/billing/index.tsx`
- `client/src/pages/analytics/index.tsx`
- `client/src/pages/users/*`
- `client/src/pages/login.tsx`
- `client/src/pages/onboarding/*`

La iteración previa `Consola_DPR_V2.zip` se tomó solo como infraestructura modular reutilizable. No se usó como referencia funcional porque ya había recortado el producto.

## Qué se reutilizó del original

- El mapa real de módulos del sidebar:
  - Dashboard
  - Evaluados
  - Enrollments
  - Templates
  - Reclutamiento Inteligente
  - Credencialización
  - Facturación
  - Analítica
  - Usuarios
- Las rutas visibles y flows principales:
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
  - `/users`
  - `/users/:id`
  - `/onboarding/:token`
  - `/onboarding/:token/password`
- La taxonomía funcional del dominio:
  - áreas y subáreas
  - niveles N1B-N5B
  - módulos ERC
  - tipos DPR
  - work locations
  - períodos de facturación
  - roles, permisos y estados de usuarios
- Los bloques de UI que definen la consola:
  - KPIs
  - tablas operativas
  - tabs y subtabs
  - perfil de evaluado con historial CPV
  - breakdown de facturación
  - tabs de credencialización
  - subnavegación de analítica

## Qué se descartó

- Toda la estructura `client/`, `server/` y `shared/`.
- Express, sesiones y endpoints `/api`.
- Drizzle, PostgreSQL y la dependencia del server provisional.
- Artefactos y carpetas del entorno Replit.
- Páginas monolíticas originales tal como estaban.
- La reinterpretación previa que convertía la consola en un producto reducido o centrado solo en analítica.

## Por qué se descartó

- El problema del original no era el alcance del producto, sino su implementación: UI, networking, hooks y lógica de negocio convivían en los mismos archivos.
- Mantener el backend provisional dentro del entregable impedía tratar el frontend como una consola independiente y portable.
- Las pantallas de 500 a 1800+ líneas hacían inviable continuar desarrollo sin reestructurar primero.
- La versión previa de Codex reducía módulos reales a shells y cambiaba la navegación conceptual; eso rompía el alcance visible del sistema.

## Problemas detectados en el código original

- `client/src/pages/evaluados/profile.tsx` con 1849 líneas.
- `client/src/pages/analytics/index.tsx` con 1067 líneas.
- `client/src/pages/credentialing/index.tsx` con 881 líneas.
- `client/src/pages/recruitment/index.tsx` con 837 líneas.
- `client/src/pages/templates/list.tsx` con 833 líneas.
- `client/src/pages/enrollments/new.tsx` con 803 líneas.
- Acoplamiento fuerte entre render, hooks de datos y backend.
- Dependencia de `/api` para casi cualquier vista.
- Mezcla de conceptos de producto con artefactos de infraestructura en la misma raíz.

## Cómo se preservó el alcance funcional

- Se reconstruyó la consola como un solo frontend Vite.
- Se restauraron las rutas de detalle de Evaluados y Usuarios.
- En Enrollments se separó listado y creación, y se mantuvo la edición visual de procesos del CPV.
- En Evaluados se conservó el perfil con tabs, historial CPV, bloques N1B-N5B, ERC, DPR y documentos.
- En Usuarios se mantuvo listado, invitación, perfil, permisos, estado y shell de UPIN.
- En Analítica se mantuvo General, DPR y ERC, con subtabs de ERC.
- En Credencialización se mantuvieron Colaboradores, Templates, Emisión Física y Auditoría.
- Login y onboarding siguen existiendo como rutas públicas.

## Modularización aplicada

- Router y shell en `src/app/`.
- Navegación principal en `src/routes/`.
- Datos mock estables en `src/mock/`.
- Módulos separados por feature dentro de `src/features/`.
- Componentes de layout y UI desacoplados de los módulos de negocio.

## Recomendaciones para escalar después

- Introducir servicios por módulo antes de conectar backend real.
- Añadir pruebas por feature, empezando por routing, auth mock y formularios críticos.
- Partir los datasets mock grandes por módulo cuando entren APIs reales.
- Aplicar code splitting al bundle principal; el build actual funciona, pero Vite ya reporta un chunk grande por el volumen de la consola.
