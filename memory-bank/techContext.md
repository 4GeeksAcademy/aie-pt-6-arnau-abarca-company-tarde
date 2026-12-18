# Contexto técnico

**Actualizado:** 2026-12-18.

## Stack tecnológico

### Herramientas actuales de Nexova

- **HubSpot:** CRM utilizado por el equipo comercial, con adopción inconsistente.
- **Zendesk legacy:** helpdesk existente.
- **ATS interno:** sistema de seguimiento de candidatos construido a medida a principios de la década de 2010.
- **Google Workspace:** incluye herramientas como Drive, Forms, hojas de cálculo y correo, usadas para conectar procesos que hoy son mayormente manuales.

Estas herramientas forman el entorno actual de la empresa descrito en [CONTEXT.es.md](../CONTEXT.es.md); no son integraciones implementadas por el proyecto.

### Stack del proyecto

El monorepo contiene la landing estática, una página independiente de registro de talento, una API FastAPI y un backoffice para análisis de incidencias. La landing está definida en [spec.md](../specs/001-website-nexova/spec.md); el formulario y su validación local simulada en [spec.md de la entrega 002](../specs/002-talent-form-nexova/spec.md). El header del formulario usa el mismo posicionamiento sticky (`sticky top-0 z-20`) que el de la landing. Las tareas interactivas de aceptación del formulario 4.2–4.9 siguen pendientes; no hay despliegue de producción confirmado.

| Componente de la web  | Implementación y fuente                                                                                                                                                                                                                                                                        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Documento público     | HTML5 semántico en español, metadatos, canonical y JSON-LD `Organization`: [index.html](../uis/website/index.html). La landing y el formulario declaran canonicals para `https://nexova.com/` y `https://nexova.com/application.html`; publicación e indexabilidad aún no confirmadas.         |
| Estilos               | Tailwind CSS y CLI 4.3.0, sin framework de frontend; entrada con importación, fuente local y tokens en [styles.css](../uis/website/styles.css). Versiones y scripts en [package.json](../uis/website/package.json).                                                                            |
| Navegación            | JavaScript nativo con menú no modal, teclado, estado ARIA, cambios de breakpoint y alternativa sin JavaScript: [navigation.js](../uis/website/navigation.js) e [index.html](../uis/website/index.html).                                                                                        |
| Formulario de talento | HTML en `application.html` y validación/envío simulado en `validation.js`; no transmitir ni persistir datos. La evidencia y las pruebas pendientes están en [matriz del formulario](../uis/website/docs/talent-form-acceptance.md) y [tasks.md 002](../specs/002-talent-form-nexova/tasks.md). |
| Entorno local         | Node.js >=22, npm y `http-server` 14.1.1. Dependencias directas fijadas en [package.json](../uis/website/package.json) y resolución reproducible en [package-lock.json](../uis/website/package-lock.json).                                                                                     |
| Recursos              | Fotografías WebP responsive, Inter variable e iconos Lucide servidos localmente; procedencia y licencias en [README.es.md](../uis/website/README.es.md).                                                                                                                                       |

La entrada Tailwind genera `assets/styles.css` minificado, excluido de Git junto con las dependencias locales mediante [.gitignore del componente](../uis/website/.gitignore). El HTML sí enlaza ese CSS generado; debe compilarse después de instalar. Las decisiones del componente y sus archivos están descritos en [plan.md](../specs/001-website-nexova/plan.md).

**Incidencia operativa confirmada (2026-10-23):** el CSS generado puede no estar presente tras un checkout o una limpieza porque está ignorado por Git. La landing se visualiza sin sus estilos hasta ejecutar `npm run build`. Además, iniciar `http-server` desde la raíz del monorepo sirve el contenido equivocado: `/` puede mostrar un índice y las rutas relativas de la landing responden 404. Ejecutar y servir desde `uis/website/`; el diagnóstico debe comprobar el directorio, no inferir que el build o el servidor son correctos por una respuesta 200 en `/`.

Existe además metadata para el paquete privado `@repo/shared-types` en [package.json del paquete compartido](../packages/shared/package.json); no implica un runner de workspace en la raíz. La guía [README.es.md](../README.es.md) recomienda **FastAPI** para una API centralizada; el caso de incidencias ya tiene una implementación en [services/api/](../services/api/). La elección de HTML estático solo confirma el frontend de la landing; no decide el stack de futuras interfaces, base de datos, modelos de IA, autenticación o despliegue.

### Talent Pipeline Tracker (añadido 2026-12-11)

- Aplicación independiente en [uis/talent-pipeline-tracker](../uis/talent-pipeline-tracker/): Next.js App Router 16.4.6, React 19.3.0, TypeScript 5 y Tailwind CSS 4.3.3.
- Consume la API Talent Tracker externa y compartida mediante `fetch` y `NEXT_PUBLIC_API_URL`. No tiene backend propio, API Routes, base de datos, persistencia propia, store global ni librería adicional de estado.
- Estructura principal: `types/api.ts`, `lib/`, `components/candidates/`, `components/notes/` y `components/ui/`. Los scripts disponibles son `npm run dev`, `npm run lint` y `npm run build`, ejecutados desde el directorio de la app.
- El listado serializa `status`, `stage`, `search`, `page` y `limit` en la URL. `useSearchParams` se usa en un Client Component envuelto en `Suspense` desde `app/page.tsx`.
- Las rutas `/candidates/[id]` y `/candidates/[id]/edit` declaran `export const instant = false` y esperan `connection()` antes de consultar datos externos, evitando prerenderizar esas páginas con datos de la API.
- La app usa `GET/POST /records`, `GET/PUT/PATCH /records/{id}` y operaciones de notas en `/records/{id}/notes`. La UI no permite eliminar candidaturas; las escrituras y limpiezas de validación se limitaron a un registro sintético propio.
- No hay suite automatizada ni despliegue de producción confirmados; las validaciones y limitaciones observadas están en [progress.md](./progress.md) y [tasks.md de la entrega 003](../specs/003-talent-pipeline-tracker/tasks.md).

### Procesamiento de candidatos

[packages/automatizaciones/](../packages/automatizaciones/) contiene modelos y utilidades TypeScript para validar, filtrar, buscar, puntuar y resumir candidatos, vacantes y procesos de selección. No incluye API, persistencia ni integraciones. El paquete no tiene configurados scripts propios de build, typecheck o pruebas.

### Analizador local de incidencias

- Python 3.12.15 se ha usado para comprobar el analizador de incidencias con la biblioteca estándar, sin pandas ni otras dependencias externas.
- La entrega implementada está en [scripts/incidents-analysis/analyze.py](../scripts/incidents-analysis/analyze.py), con documentación en [README.es.md](../scripts/incidents-analysis/README.es.md).
- El programa recibe una ruta CSV, valida registros y produce métricas agregadas por consola y en `results.csv`. No incorpora FastAPI, persistencia ni frontend.
- Los archivos CSV de tickets pueden contener correos sensibles. El analizador no debe imprimir, registrar ni exportar direcciones individuales ni otros valores de registro.
- La API implementada reutiliza esta lógica en [services/api/](../services/api/) y expone `POST /api/incidents/analyze` y `GET /api/incidents/results/export`. La aplicación usa FastAPI, Uvicorn y Pydantic; conserva solo el último análisis válido en memoria.
- Las verificaciones HTTP observaron los resultados `100/96/4`, media `3.84`, respuestas de error y exportación agregada. El usuario confirmó que también se realizó la comprobación con Postman, sin detallar sus casos en esta sesión.

### Backoffice de incidencias

- La entrega 007 está implementada en [uis/backoffice/](../uis/backoffice/) con Next.js App Router, React, TypeScript y Tailwind CSS. Permite seleccionar o arrastrar un CSV, consultar métricas agregadas y descargar el resultado.
- Consume la API 006 mediante `NEXT_PUBLIC_API_URL`. En Codespaces, el navegador necesita una URL accesible para el puerto reenviado de la API; `127.0.0.1` apunta al equipo del navegador, no necesariamente al Codespace. El origen del frontend debe estar permitido por CORS y puede cambiar entre entornos.
- La comprobación manual del 2026-12-18 confirmó el análisis `100/96/4`, media `3.84`, descarga agregada, retirada y selección del archivo y rechazo de una imagen. El CSV vacío no se comprobó en esa sesión.
- No hay autenticación, persistencia permanente ni despliegue de producción confirmado. El último análisis vive en memoria en la API y se pierde al reiniciarla.

### Ejecución y verificaciones de la web

Desde `uis/website/`, los comandos documentados y comprobados son:

```bash
npm ci
npm run build
npx http-server . -a 0.0.0.0 -p 8080
```

El script `watch` está configurado, pero no se ha comprobado su recompilación automática. Si el puerto está ocupado, usar otro; no servir la raíz del monorepo ni hacer público el puerto sin revisar el contenido expuesto. La ejecución local no constituye una publicación final. Instrucciones y resultados en [README.es.md](../uis/website/README.es.md).

Las comprobaciones se realizaron con Playwright/Chromium y axe-core 4.14.0 como herramientas temporales fuera del proyecto, no como dependencias ni suite de tests versionada. Incluyen responsive, teclado, contraste, JSON-LD comparado con el briefing, zoom nativo al 200%, redistribución a 320 CSS px y revisión de red y almacenamiento. Sus resultados y limitaciones están en [README.es.md](../uis/website/README.es.md); no equivalen a certificación WCAG o de seguridad. PageSpeed Insights/Lighthouse y las evidencias de rendimiento siguen pendientes en [tasks.md](../specs/001-website-nexova/tasks.md).

## Decisiones y pautas de arquitectura

La [propuesta de arquitectura](../docs/ARQUITECTURE_PROPOSAL.md) documenta un monolito modular hexagonal con FastAPI. Siguen pendientes la decisión sobre la arquitectura y la integración de las reglas TypeScript con una posible API Python, así como la correspondencia entre los modelos de selección y el contrato definitivo de Nexova.

- Mantener los entregables organizados en el monorepo por responsabilidad: `uis/` para interfaces, `services/` para APIs y workers, `data/` para datasets y pipelines, `agents/` para agentes, `skills/` y `mcps/` para capacidades e integraciones, `workflows/` para orquestación, y `packages/` o `shared/` para código reutilizable.
- Como punto de partida, preferir una API centralizada en FastAPI antes que dividir el backend en microservicios. Extraer workers separados solo cuando exista una necesidad concreta.
- Para datos, la estructura prevista es `raw` → `pipelines` → `process`; los resultados pueden ser consumidos por servicios, interfaces o agentes. `data/eval/` se reserva para conjuntos de evaluación y medición de calidad.
- Documentar cada aplicación, servicio, agente o pipeline en su propia subcarpeta, incluyendo su propósito, tecnología y forma de ejecución.
- Las herramientas actuales de Nexova deberán tratarse como sistemas existentes a integrar o sustituir según se definan los casos de uso; el método de integración todavía no está especificado.

Estas pautas generales describen la arquitectura recomendada por [README.es.md](../README.es.md), no servicios ya desplegados. Para la web, aplicar además el alcance de [spec.md](../specs/001-website-nexova/spec.md), las decisiones de [plan.md](../specs/001-website-nexova/plan.md) y las salvaguardas de [AGENTS.md](../AGENTS.md).

Antes de considerar correcto el servidor, validar al menos `/`, `/assets/styles.css` y `/navigation.js`, además de los recursos locales que carga la página. Confirmar que la respuesta raíz contiene el HTML de Nexova y que cada recurso devuelve 200 con contenido no vacío; una página de índice de directorio no es una validación correcta. En Codespaces, abrir el puerto reenviado de ese mismo servidor y considerar caché/consola si las comprobaciones HTTP locales pasan pero el navegador no muestra la landing.

## Restricciones técnicas y aspectos pendientes

- No asumir plataforma integrada, telemetría centralizada o despliegue automatizado. Las herramientas corporativas y el SLA de soporte de 24 horas pertenecen al entorno descrito en [CONTEXT.es.md](../CONTEXT.es.md), no a capacidades de la landing.
- La web no incorpora persistencia, autenticación, analítica ni integración con HubSpot, Zendesk, ATS o Google Workspace. Esos protocolos y APIs siguen por definir; véanse [spec.md](../specs/001-website-nexova/spec.md) y [CONTEXT.es.md](../CONTEXT.es.md).
- El formulario está implementado, pero las pruebas manuales 4.2–4.9 no están completadas. No inferir comportamiento del navegador a partir de inspección estática ni marcar tareas sin observar sus escenarios.
- El header sticky del formulario comparte las clases de posicionamiento del header de la landing; el cambio se verificó estáticamente y por HTTP, pero no mediante inspección visual en navegador.
- La publicación final de la landing sigue condicionada por sus tareas de rendimiento de fase 4: [plan.md](../specs/001-website-nexova/plan.md) y [tasks.md](../specs/001-website-nexova/tasks.md); esta condición es independiente del formulario.
- Los datos de candidatos, empleados, clientes y tickets pueden ser sensibles. Antes de procesarlos hay que definir acceso, privacidad, retención y tratamiento; las comprobaciones de una landing sin captura no resuelven esas políticas. Salvaguardas en [AGENTS.md](../AGENTS.md).
- Siguen pendientes las decisiones generales de persistencia, colas, proveedor de IA, autenticación/autorización, observabilidad, CI/CD, despliegue y futuras interfaces. No extender el stack de la landing al resto del sistema sin una decisión documentada; alcance general en [projectbrief.md](./projectbrief.md).
