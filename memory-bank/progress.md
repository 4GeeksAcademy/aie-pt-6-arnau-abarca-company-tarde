# Progreso del proyecto

**Actualizado:** 2026-12-18.

## Estado actual del desarrollo

- El primer caso de uso implementado es la landing pública de Nexova. Su alcance, usuarios y criterios de aceptación están en [spec.md](../specs/001-website-nexova/spec.md); el trabajo se organiza en [plan.md](../specs/001-website-nexova/plan.md) y [tasks.md](../specs/001-website-nexova/tasks.md).
- Las fases 1 a 3 están completadas: base ejecutable, contenido y diseño responsive, navegación, SEO, Schema.org y comprobaciones de accesibilidad y privacidad. La fase 4 sigue pendiente según [tasks.md](../specs/001-website-nexova/tasks.md).
- La landing está en [index.html](../uis/website/index.html), con Tailwind compilado desde [styles.css](../uis/website/styles.css) y navegación móvil en [navigation.js](../uis/website/navigation.js). La instalación y ejecución local están documentadas en [README.es.md de la web](../uis/website/README.es.md).
- Incidencia de visualización reproducida y resuelta en Codespaces el 2026-10-23: el artefacto `uis/website/assets/styles.css` no existía inicialmente y fue regenerado con `npm run build`. También se reprodujo que servir desde la raíz del monorepo muestra un índice de directorio y devuelve 404 para los recursos de la landing. Sirviendo desde `uis/website/`, `/`, CSS, JavaScript, fotografía y fuente devolvieron HTTP 200. El servidor de comprobación se detuvo al terminar la prueba.
- El contenido y el marcado `Organization` siguen [BRIEFING.md](../uis/website/BRIEFING.md), con el diseño de [DESIGN.md](../uis/website/docs/DESIGN.md) y las correcciones de auditoría de [AGENTS.md](../AGENTS.md): fundación en 2011, 15 años de experiencia y copyright 2026.
- El 2026-10-25 se añadieron canonicals autorreferentes a la landing (`https://nexova.com/`) y al formulario (`https://nexova.com/application.html`). `npm run build`, las comprobaciones de sintaxis JavaScript y `git diff --check` finalizaron correctamente; también se comprobó que los valores exactos constan en ambos HTML. El README de la web registra el alcance y límites: no se verificaron publicación, accesibilidad externa ni indexación. No se añadieron `robots.txt` ni `sitemap.xml`; quedan pendientes confirmar producción e indexabilidad del formulario.
- El formulario de talento es una entrega independiente y está implementado en [application.html](../uis/website/application.html), [validation.js](../uis/website/validation.js) y Tailwind. Su header ahora usa `sticky top-0 z-20`, igual que el de la landing, para permanecer arriba al desplazarse. La aceptación interactiva sigue abierta: en [tasks.md de la entrega 002](../specs/002-talent-form-nexova/tasks.md), las tareas 4.2–4.9 están sin marcar. La matriz [talent-form-acceptance.md](../uis/website/docs/talent-form-acceptance.md) registra qué se revisó estáticamente y qué requiere navegador.
- El contexto general se mantiene en [projectbrief.md](./projectbrief.md) y [techContext.md](./techContext.md). FastAPI está implementado en la entrega 006 para el analizador de incidencias; la organización general del monorepo se describe en [README.es.md](../README.es.md).

### Talent Pipeline Tracker — Hito 003 (actualizado 2026-12-11)

- Implementados el contrato de API, los tipos, el cliente HTTP y servicios, el listado, filtros, búsqueda y paginación, detalle, cambios de estado/etapa, notas, alta, edición y estados visuales. Rutas principales: `/`, `/candidates/[id]`, `/candidates/new` y `/candidates/[id]/edit`.
- `npm run lint`, `npm run build` y `git diff --check` finalizaron correctamente desde `uis/talent-pipeline-tracker/`. Las rutas `/` y `/candidates/new` respondieron HTTP 200.
- La revisión manual del 2026-12-11 recorrió listado, filtros, búsqueda, paginación, detalle, PATCH, notas, alta, edición y navegación, sin identificar errores importantes. Las escrituras se probaron con un registro sintético propio y se limpió únicamente ese registro y sus datos de prueba.
- Pendientes la comprobación visual real en distintos viewports y el recorrido completo con teclado/lector de pantalla. No hay suite automatizada de tests ni despliegue de producción confirmado.

### Procesamiento de candidatos y propuesta de arquitectura

- **Procesamiento de candidatos — hito 003:** implementados los modelos y utilidades TypeScript de selección en [packages/automatizaciones/](../packages/automatizaciones/). Las tareas de la [especificación](../specs/003-candidate-processing/tasks.md) figuran completadas; el paquete no dispone de runner de pruebas ni typecheck configurado.
- **Propuesta de arquitectura:** documentada una [propuesta transversal para Nexova](../docs/ARQUITECTURE_PROPOSAL.md), con consideraciones específicas sobre modelos, scoring determinista, validación, privacidad y métricas de selección. La propuesta no acredita la implementación del backend ni de las integraciones.

### Analizador de incidencias — hito 005 (actualizado 2026-12-17)

- Implementado el analizador local en [scripts/incidents-analysis/analyze.py](../scripts/incidents-analysis/analyze.py), con [README.es.md](../scripts/incidents-analysis/README.es.md), reglas de validación, resumen por consola y exportación agregada a `results.csv`.
- La ejecución con el CSV de referencia confirmó 100 registros, 96 válidos y 4 inválidos. También confirmó las categorías, estados, distribución de satisfacción y media `3.84` esperadas por [CONTEXT.md](../specs/005-analizador-archivo-incidentes/CONTEXT.md).
- La comprobación no mostró ni exportó correos ni valores individuales. La implementación usa Python 3.12.15 y la biblioteca estándar, sin dependencias externas.
- Las fases 1–5 están documentadas como completadas en [tasks.md](../specs/005-analizador-archivo-incidentes/tasks.md). Backend y frontend siguen fuera de esta entrega.
- Existe una API FastAPI implementada para exponer el analizador en [entrega 006](../specs/006-backend-incident-analyzer/spec.md). Incluye POST multipart, GET de exportación, errores seguros y último análisis en memoria; el alcance técnico se describe en [services/api/README.es.md](../services/api/README.es.md).

### API de incidentes — hito 006 (actualizado 2026-12-18)

- Implementadas las fases 1–7 en `services/api/`: entorno FastAPI, esquemas Pydantic, reutilización de la lógica 005, POST `/api/incidents/analyze`, GET `/api/incidents/results/export`, errores y privacidad.
- Comprobaciones HTTP verificadas: POST válido con `100/96/4` y media `3.84`; exportación posterior con CSV agregado; respuestas `400/422/404/500` y preservación del último análisis válido ante fallos.
- El usuario confirmó el 2026-12-18 que se realizó la comprobación con Postman. No detalló sus escenarios ni resultados en esta sesión; no atribuirle casos concretos sin evidencia adicional.

### Backoffice de incidencias — hito 007 (actualizado 2026-12-18)

- Implementado en `uis/backoffice/` con Next.js App Router. Permite cargar un CSV, mostrar métricas agregadas y descargar el último resultado de la API 006.
- En Codespaces, el usuario observó el análisis con `100/96/4` y media `3.84`, descargó `results.csv` y confirmó que las cifras coincidían y que contenía métricas agregadas. También comprobó retirar y seleccionar de nuevo un archivo y el rechazo de una imagen.
- La prueba de CSV vacío iniciada en esta sesión se canceló y no se completó. El [README del backoffice](../uis/backoffice/README.es.md) documenta comprobaciones anteriores de archivo vacío y otros errores, además de lint y build.
- La URL de la API debe ser accesible desde el navegador y el origen del frontend debe estar permitido por CORS. La API solo conserva el último análisis en memoria; no hay autenticación ni despliegue confirmado.

## Validaciones realizadas

Los resultados y sus límites están documentados en [README.es.md de la web](../uis/website/README.es.md):

- Instalación mediante `npm ci`, compilación y servidor `npx` comprobados. La auditoría de dependencias reportó cero vulnerabilidades conocidas en la comprobación documentada del 2026-10-22; no es una garantía permanente. El modo `watch` está configurado, pero su recompilación automática no se ha verificado.
- Tras la incidencia del 2026-10-23, `npm run build` regeneró `assets/styles.css` (12.982 bytes); `node --check navigation.js` terminó correctamente. Con el servidor iniciado en `uis/website/`, `/` (12.444 bytes), `/assets/styles.css`, `/assets/team.webp`, `/assets/team-small.webp`, `/assets/inter-latin-variable.woff2` y `/navigation.js` respondieron HTTP 200. Se verificó que `/` entrega el título Nexova y enlaza el CSS y JavaScript esperados. Estas comprobaciones no prueban la visualización en el navegador del usuario ni sustituyen la auditoría de rendimiento.
- Contenido y navegación revisados a 375px, 768px y 1440px; teclado, foco, menú y alternativa sin JavaScript comprobados. El JSON-LD se comparó estructuralmente con el briefing.
- Axe-core 4.14.0 sin infracciones detectadas en los estados revisados de móvil y escritorio, complementado con recorrido de teclado. Zoom nativo al 200% y redistribución a 320 CSS px comprobados sin desbordamientos ni solapamientos detectados.
- Las visitas revisadas no capturaron datos ni generaron peticiones automáticas a terceros o almacenamiento del navegador. Esto no certifica seguridad ni conformidad completa con WCAG; no se ha probado con un lector de pantalla real ni con un validador externo de Schema.org.
- Para el formulario, `node --check validation.js`, `node --check navigation.js`, `npm run build` e inspecciones estáticas/HTTP constan como correctos en su documentación (2026-10-23). No se observaron en navegador los casos funcionales 4.2–4.9; no afirmar que se verificaron red/almacenamiento, JavaScript desactivado, teclado, lector de pantalla, responsive o zoom. La revisión guiada se pausó antes de ejecutar los pasos; el usuario no va a probarlos ahora.
- El 2026-10-24 se igualaron las clases de posicionamiento sticky del header del formulario y de la landing. `git diff --check` pasó y las rutas `/`, `/assets/styles.css` y `/application.html` respondieron HTTP 200 en el puerto 8080. Esto verifica el diff y la entrega HTTP, no el comportamiento visual en navegador; las tareas interactivas 4.2–4.9 continúan pendientes.
- El 2026-10-25, tras el cambio SEO, `npm run build`, `node --check navigation.js`, `node --check validation.js`, la comprobación literal de ambos canonical y `git diff --check` finalizaron correctamente. No se realizó prueba HTTP, revisión en navegador, auditoría de rendimiento ni comprobación de indexación; consultar [README.es.md de la web](../uis/website/README.es.md).

## Limitaciones actuales

- Pendientes la URL pública temporal de Codespaces, PageSpeed Insights o Lighthouse, la captura con rendimiento mínimo de 80 y el cierre de la matriz de aceptación: [fase 4 de tasks.md](../specs/001-website-nexova/tasks.md). No hay todavía una puntuación de rendimiento verificada.
- En el intento documentado del 2026-10-23, PageSpeed Insights respondió HTTP 429 por cuota agotada. Lighthouse 13.5.0 no obtuvo un informe: Chromium no arrancó; la inspección del entorno identificó la dependencia de sistema `libglib-2.0.so.0` ausente. No se instaló software del sistema y no existe puntuación ni captura de rendimiento válida. Consultar [README.es.md de la web](../uis/website/README.es.md) y [matriz de aceptación](../uis/website/docs/acceptance.md).
- La integración del formulario permanece bloqueada por su entrega independiente. La referencia al mercado latinoamericano sigue pendiente de aclaración; no se deben inventar sedes ni publicar direcciones exactas sin confirmar, según [AGENTS.md](../AGENTS.md).
- La investigación de keyword objetivo y la discrepancia entre «más de 10 años» en el hero y «15 años» en otras partes siguen pendientes de decisión de contenido. No se modificaron textos comerciales por la actualización de canonical.
- El stack implementado incluye la web estática, el frontend del tracker, las utilidades TypeScript de selección, el analizador local de incidencias, la API FastAPI 006 y el backoffice 007. Persistencia propia, autenticación, observabilidad, CI/CD y despliegue de producción siguen por definir; véase [techContext.md](./techContext.md).
- HubSpot, Zendesk legacy, ATS interno y Google Workspace son sistemas existentes, no integraciones implementadas por este proyecto. Tampoco hay una plataforma integrada de evaluación o métricas de producto confirmada; contexto en [CONTEXT.es.md](../CONTEXT.es.md).
- Antes de procesar datos de candidatos, empleados, clientes o tickets se deben definir acceso, privacidad, retención y tratamiento. La landing actual no resuelve esas políticas: [restricciones de techContext.md](./techContext.md).
- El contexto de soporte describe 48 horas de resolución media frente a un SLA de 24 horas; esa necesidad operativa sigue fuera del alcance de la landing: [CONTEXT.es.md](../CONTEXT.es.md).

## Próximos pasos sugeridos

1. Al retomar el formulario, reanudar por la tarea 4.2 con comprobaciones de navegador, en pasos guiados. No marcar tareas 4.2–4.9 ni cerrar la matriz hasta contar con evidencia real; si el usuario no puede probarlas, mantenerlas pendientes.
2. Mantener aparte la fase 4 de la landing: rendimiento y evidencias de despliegue siguen pendientes según [tasks.md](../specs/001-website-nexova/tasks.md).
3. Para futuros servicios y automatizaciones, acordar arquitectura y reglas de datos antes de integrar sistemas, manteniendo las decisiones pendientes de [techContext.md](./techContext.md).
4. Si se necesitan detalles de la verificación de Postman de 006, recuperar y documentar sus escenarios y resultados sin datos sensibles.
5. Completar las comprobaciones del backoffice 007 que se requieran antes de cualquier despliegue, incluidas las que no se terminaron en esta sesión.
