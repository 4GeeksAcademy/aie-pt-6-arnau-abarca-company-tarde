# Plan de implementación: Backoffice de análisis de incidencias

**Identificador:** 007-backoffice-incident-analyzer

**Estado:** Plan original; el backoffice está implementado. Consultar el README y el registro de progreso para las comprobaciones y sus límites (2026-12-18).

**Fuentes:** [spec.md](./spec.md), [spec.md de la entrega 006](../006-backend-incident-analyzer/spec.md), [DESIGN.md](../../uis/website/docs/DESIGN.md) y [README de interfaces](../../uis/README.es.md).

## 1. Objetivo y alcance

Crear `uis/backoffice/` como una aplicación Next.js independiente que permita cargar un CSV de incidencias, enviar el archivo al API FastAPI y presentar métricas agregadas, motivos de invalidación, categorías, estados y satisfacción.

No se implementará backend propio, persistencia, autenticación, IA, base de datos ni integración externa. El frontend consumirá únicamente:

- `POST /api/incidents/analyze` con multipart.
- `GET /api/incidents/results/export` con descarga CSV.

## 2. Archivos y ubicaciones previstos

Las rutas son relativas a la raíz del repositorio.

| Ruta                                                        | Función                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------- |
| `uis/backoffice/package.json`                               | Scripts y dependencias de Next.js, React, TypeScript y Tailwind. |
| `uis/backoffice/app/layout.tsx`                             | Shell y metadatos generales del backoffice.                      |
| `uis/backoffice/app/globals.css`                            | Tokens visuales, Tailwind y estilos globales.                    |
| `uis/backoffice/app/page.tsx`                               | Redirección o página inicial hacia `/incidents/analyze`.         |
| `uis/backoffice/app/incidents/analyze/page.tsx`             | Vista principal de carga y resultados.                           |
| `uis/backoffice/components/layout/AppShell.tsx`             | Cabecera, navegación y composición interna.                      |
| `uis/backoffice/components/incidents/IncidentUploader.tsx`  | Selector, drag-and-drop y validación local del CSV.              |
| `uis/backoffice/components/incidents/AnalysisSummary.tsx`   | Totales de registros válidos e inválidos.                        |
| `uis/backoffice/components/incidents/InvalidReasons.tsx`    | Motivos activados y cantidades.                                  |
| `uis/backoffice/components/incidents/CategoryBreakdown.tsx` | Categorías y porcentajes.                                        |
| `uis/backoffice/components/incidents/StatusBreakdown.tsx`   | Estados y porcentajes.                                           |
| `uis/backoffice/components/incidents/SatisfactionIndex.tsx` | Media y distribución de puntuaciones.                            |
| `uis/backoffice/components/ui/AsyncState.tsx`               | Estados pendientes, vacíos y errores.                            |
| `uis/backoffice/lib/api-client.ts`                          | URL base, fetch y manejo seguro de respuestas HTTP.              |
| `uis/backoffice/lib/incident-api.ts`                        | Adaptadores de POST multipart y GET de exportación.              |
| `uis/backoffice/types/incidents.ts`                         | Tipos TypeScript derivados del contrato de API.                  |
| `uis/backoffice/README.es.md`                               | Instalación, ejecución y configuración local.                    |
| `specs/007-frontend-backoffice-incident-analyzer/tasks.md`  | Tareas futuras de implementación y validación.                   |

## 3. Fases de implementación

### Fase 1: Crear la base Next.js

1. Crear `uis/backoffice/` con Next.js App Router, React y TypeScript.
2. Mantener las versiones compatibles con `uis/talent-pipeline-tracker/` como punto de partida.
3. Configurar Tailwind CSS y scripts `dev`, `build`, `lint` y `start`.
4. Crear `app/layout.tsx`, `app/page.tsx` y `app/globals.css`.
5. Verificar que la aplicación arranca, responde en su puerto y compila sin errores.

**Salida prevista:** aplicación ejecutable con rutas vacías o redirección provisional.

### Fase 2: Definir diseño base y navegación

1. Crear `AppShell.tsx` con navegación hacia `/incidents/analyze`.
2. Definir estado activo, cabecera y menú adaptable.
3. Aplicar los tokens Nexova: primario, acento, superficie, textos, bordes, errores y éxito.
4. Usar Inter o alternativa system, ritmo de 8 px y radios consistentes.
5. Crear estilos responsive para escritorio y móvil sin replicar composición comercial.

**Salida prevista:** shell accesible y navegación funcional.

### Fase 3: Tipos y cliente HTTP

1. Crear `types/incidents.ts` con todos los campos devueltos por el backend.
2. Usar tipos explícitos para objetos, porcentajes, media y distribución.
3. Crear `lib/api-client.ts` con `NEXT_PUBLIC_API_URL` y manejo seguro de errores HTTP/red.
4. Crear `lib/incident-api.ts` para enviar `multipart/form-data` y descargar la respuesta CSV.
5. No usar `any` ni registrar payloads completos, emails o trazas sensibles.

**Salida prevista:** adaptadores tipados sin persistencia ni procesamiento local del CSV.

### Fase 4: Componente de carga

1. Crear `IncidentUploader.tsx` con selección de archivo y drag-and-drop si el navegador lo permite.
2. Permitir un solo archivo y reemplazo antes del envío.
3. Validar `.csv`, tamaño distinto de cero y ausencia de selección múltiple.
4. Mostrar nombre seleccionado, estado pendiente y errores junto al componente.
5. Deshabilitar enviar mientras la solicitud está en curso.

**Salida prevista:** carga accesible y validada antes de llamar a la API.

### Fase 5: Resumen de resultados

1. Crear `/incidents/analyze/page.tsx` y almacenar el resultado solo en estado React local.
2. Crear `AnalysisSummary.tsx` con totales de registros, válidos e inválidos.
3. Crear `InvalidReasons.tsx` con etiquetas visibles y solo cantidades positivas.
4. Crear `CategoryBreakdown.tsx` y `StatusBreakdown.tsx` con cantidades y porcentajes.
5. Crear `SatisfactionIndex.tsx` con media y distribución 1–5.
6. Representar `null` y porcentajes vacíos como valores no disponibles, no como cero.

**Salida prevista:** resumen completo sin mostrar campos individuales ni correos.

### Fase 6: Descarga CSV

1. Conectar el botón `Descargar resultados CSV` a `GET /api/incidents/results/export`.
2. Transformar la respuesta HTTP en una descarga del navegador llamada `results.csv`.
3. Deshabilitar el botón durante la descarga y conservar el último análisis mientras falla.
4. Mostrar `404` como ausencia de análisis reciente y mostrar mensajes seguros de red o servidor.

**Salida prevista:** descarga agregada sin persistencia propia.

### Fase 7: Estados, accesibilidad y responsive

1. Implementar estados inactivo, seleccionado, pendiente, correcto, sin datos y errores.
2. Usar HTML semántico, labels, foco visible, estados ARIA y mensajes anunciados.
3. Mantener controles con objetivos táctiles adecuados y navegación por teclado.
4. Adaptar rejillas y paneles desde escritorio hasta móvil sin desbordamientos.
5. Diferenciar estados mediante texto e iconos además de color.

**Salida previa:** interfaz usable en escritorio y móvil.

### Fase 8: Verificación funcional

1. Confirmar CORS y conectividad con el backend local.
2. Configurar `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` localmente.
3. Subir el CSV autorizado de referencia y comprobar `100/96/4`, categorías, estados y media `3.84`.
4. Comprobar archivo vacío, extensión inválida, sin archivo y error de API.
5. Comprobar descarga CSV y ausencia de correos o datos individuales.
6. Revisar navegación, teclado, foco, responsive y estados vacíos.
7. Ejecutar `npm run lint`, `npm run build` y `git diff --check` desde `uis/backoffice/`.

**Salida prevista:** evidencia funcional y de compilación documentada.

## 4. Validaciones y decisiones pendientes

- Confirmar CORS del backend para el origen local de Next.js.
- Confirmar la lista exacta de scripts y versiones antes de generar el proyecto; no copiar dependencias innecesarias.
- Confirmar si se usarán barras, tabla o ambos para categorías y satisfacción.
- Confirmar si el menú lateral existe en otra aplicación o se construirá únicamente para el backoffice.
- Confirmar el puerto local de Next.js cuando el backend use `127.0.0.1:8000`.
- Mantener `.env.local` fuera de Git y no documentar secretos.

## 5. Fuera de alcance

No se implementarán autenticación, autorización, backend propio, base de datos, almacenamiento persistente, rutas API del Next.js, IA, telemetría externa, despliegue ni integración con otros sistemas.
