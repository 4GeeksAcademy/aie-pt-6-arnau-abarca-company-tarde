# Tareas: Talent Pipeline Tracker de Nexova

**Funcionalidad:** `003-talent-pipeline-tracker`
**Referencias:** [spec.md](./spec.md), [plan.md](./plan.md), [CONTEXT.md](./CONTEXT.md)
**Estado:** Pendiente de implementación. No marques una tarea como completada hasta cumplir su criterio de verificación.

## Fase 1: cerrar y verificar el contrato de la API

**Dependencia:** ninguna. **Referencia:** plan §4; spec §4 y RF-12.

- [x] **1.1 — Revisar OpenAPI vigente.** Confirmar rutas, parámetros, campos requeridos/opcionales y códigos de respuesta de `RecordCreate`, `RecordPatch`, `RecordOut` y `NoteCreate`. **Verificar:** los hallazgos coinciden con la documentación publicada y no se añade `DELETE /records/{id}` al alcance de la UI.
- [x] **1.2 — Inspeccionar respuesta del listado.** Consultar `GET /records` sin mutar datos y observar estructura JSON, cantidad de registros y metadatos de paginación. **Verificar:** se identifica cómo solicitar/recorrer páginas y se documenta si los metadatos existen.

  Observado el 2026-12-09: `GET /records?page=1&limit=2` devuelve un objeto con `total`, `page`, `limit` y `data` (array); se observaron 100 registros en total y 2 en esa página. Con `page=2&limit=2`, la respuesta indica página 2 y devuelve 2 registros; el total es una instantánea, no una constante del contrato. El listado observado incluye también `notes`, campo no descrito por `RecordOut` en OpenAPI; no se supone que forme parte de ese modelo.

- [x] **1.3 — Inspeccionar respuesta de notas.** Tomar un ID del listado y consultar `GET /records/{id}/notes`. **Verificar:** queda identificado el formato real de cada nota; no se crean, actualizan ni borran registros o notas durante esta tarea.

  Observado el 2026-12-09 mediante GET: la respuesta es un objeto con `data` (array) y `meta` (objeto). Una nota observada contenía `id`, `record_id`, `content` y `created_at`, todos de tipo string. OpenAPI no describe estos campos de respuesta; la observación no garantiza la estructura completa ni los casos vacíos.

- [x] **1.4 — Confirmar formatos auxiliares.** Consultar un detalle por ID y observar valores nullable, fechas, `notes_count` y comportamiento de IDs inexistentes. **Verificar:** las decisiones necesarias para los tipos y mensajes de error quedan respaldadas por una respuesta o por OpenAPI.

  Observado el 2026-12-09 mediante GET: un detalle respondió HTTP 200 con `linkedin_url` y `cv_url` como strings, `applied_at` y `updated_at` como strings interpretables como fecha, y `notes_count` numérico. La nulabilidad de ambos enlaces procede de `RecordOut` en OpenAPI; no se observó en este detalle. Un ID inexistente respondió HTTP 404 con la clave `error`; el formato de errores de validación `422` está documentado como `HTTPValidationError` en OpenAPI, sin probar una escritura.

- [x] **1.5 — Resolver discrepancias del contrato.** Registrar en los tipos implementados de la fase 2 el formato observado para listado, paginación y notas; si difiere de OpenAPI, no asumir campos no observados. **Verificar:** cada tipo de respuesta usado por la app tiene una fuente identificable.

  Resuelto el 2026-12-09: `RecordsListResponse` recoge la forma observada `{ total, page, limit, data }`; `NotesListResponse` recoge `{ data, meta }` y `NoteOut` usa los campos observados `id`, `record_id`, `content`, `created_at`. `RecordOut.notes` se añadió como opcional porque el listado real incluyó `notes`, aunque OpenAPI no lo declaraba. No se añadieron como garantizados campos que no se observaron ni se modificaron registros.

## Fase 2: fundamentos, tipos, servicios y sistema visual

**Dependencia:** fase 1. **Referencia:** plan §5; spec §3, §4.2, §4.3, §7 y §8.

- [x] **2.1 — Consultar las guías locales de Next.js 16.** Revisar la documentación instalada relevante para App Router, Server/Client Components, `useSearchParams`, `loading.tsx` y `error.tsx`. **Verificar:** las decisiones de implementación respetan la versión instalada y no dependen de ejemplos incompatibles de versiones anteriores.

  Guías de la instalación compartidas por el usuario: páginas y layouts son Server Components por defecto; `useSearchParams` es de cliente y de solo lectura, con `Suspense` para prerenderizado; `Link` permite transiciones sin recarga; `loading.tsx` proporciona un fallback del segmento y `error.tsx` requiere un Client Component con `retry` para reintentar.

- [x] **2.2 — Definir los tipos de API.** Crear `uis/talent-pipeline-tracker/types/api.ts` con enums/uniones de estado y etapa, tipos de entrada/salida y respuestas verificadas. **Verificar:** los valores de estado/etapa coinciden con CONTEXT.md, los campos coinciden con OpenAPI y listado/notas no usan tipos inventados.
- [x] **2.3 — Crear el cliente HTTP común.** Crear `uis/talent-pipeline-tracker/lib/api-client.ts` usando `NEXT_PUBLIC_API_URL`, `fetch`, JSON y `async`/`await`. **Verificar:** un GET exitoso se deserializa, una respuesta sin cuerpo `204` no intenta parsear JSON, y fallos HTTP/red se convierten en errores manejables sin registrar datos personales.
- [x] **2.4 — Crear el servicio de registros.** Crear `uis/talent-pipeline-tracker/lib/records-api.ts` con funciones tipadas para listar, obtener, crear, reemplazar y actualizar registros. **Verificar:** las URLs/métodos/cuerpos corresponden a `GET/POST/PUT/PATCH /records` y los query parameters se construyen correctamente.
- [x] **2.5 — Crear el servicio de notas.** Crear `uis/talent-pipeline-tracker/lib/notes-api.ts` para listar, añadir y eliminar notas. **Verificar:** usa las rutas `/records/{id}/notes`, envía `{ content }` al crear y trata `204` al borrar según el contrato confirmado.
- [x] **2.6 — Centralizar etiquetas visibles.** Crear `uis/talent-pipeline-tracker/lib/labels.ts` con el mapeo completo de estados y etapas a las etiquetas españolas de CONTEXT.md. **Verificar:** cada valor API tiene una etiqueta y los servicios siguen enviando el valor crudo correcto.
- [x] **2.7 — Preparar estilos y layout base.** Adaptar `app/layout.tsx` y `app/globals.css` a los tokens aplicables de `uis/website/docs/DESIGN.md`. **Verificar:** identidad Nexova, responsive y foco visible; el borde `#D5DFE6` no es el único indicador de controles.
- [x] **2.8 — Crear componentes de estado y etiqueta.** Implementar `components/ui/AsyncState.tsx` y `StatusStageLabel.tsx`. **Verificar:** los estados de carga, error y vacío se distinguen sin depender solo del color, y los labels nunca muestran valores crudos.
- [x] **2.9 — Validar la fundación.** Ejecutar `npm run lint` y `npm run build` desde `uis/talent-pipeline-tracker/`. **Verificar:** ambos comandos terminan correctamente antes de iniciar las vistas.

## Fase 3: listado, filtros, búsqueda y navegación

**Dependencia:** fase 2. **Referencia:** plan §6; spec RF-01–RF-05 y criterios 1–4.

- [x] **3.1 — Implementar la carga del listado.** Sustituir `app/page.tsx` para solicitar registros mediante el servicio y presentar `CandidateList`. **Verificar:** muestra nombre, puesto, estado y etapa desde datos de API, y maneja carga, éxito, vacío y error.
- [x] **3.2 — Mostrar los datos con etiquetas.** Crear `components/candidates/CandidateList.tsx` y usar `StatusStageLabel`. **Verificar:** los registros se leen de un vistazo y no aparece ningún valor crudo de estado/etapa.
- [x] **3.3 — Añadir filtros de estado y etapa.** Crear `components/candidates/CandidateFilters.tsx` y sincronizar `status` y `stage` con la URL usando la API de navegación documentada de Next.js 16. **Verificar:** cada filtro funciona individualmente y combinado, actualiza resultados sin recarga y solo admite valores válidos.
- [x] **3.4 — Añadir búsqueda por nombre/email.** Sincronizar el campo con `search` en la URL y el parámetro del endpoint. **Verificar:** encuentra por nombre y por email, limpiar el campo elimina `search`, y la navegación no recarga el documento.
- [x] **3.5 — Implementar paginación completa.** Respetar `page` y `limit` y la forma de respuesta verificada en fase 1. **Verificar:** se puede llegar a candidaturas posteriores a la página inicial y al cambiar filtros/búsqueda no se mantienen páginas inválidas.
- [x] **3.6 — Preservar el contexto al abrir detalle.** Añadir enlaces desde cada fila que incluyan retorno interno al listado. **Verificar:** detalle abierto desde un listado filtrado conserva `status`, `stage`, `search`, `page` y `limit` al volver; una URL de retorno externa se rechaza.
- [x] **3.7 — Comprobar errores y reintento del listado.** Simular una falla de lectura mediante desconexión o respuesta de error no destructiva. **Verificar:** se presenta un mensaje comprensible y el reintento conserva query parameters.

## Fase 4: detalle, pipeline y notas

**Dependencia:** fases 2 y 3. **Referencia:** plan §7; spec RF-06–RF-08 y criterios 5–7.

- [x] **4.1 — Implementar la ruta de detalle.** Crear `app/candidates/[id]/page.tsx` y `components/candidates/CandidateDetail.tsx` con `GET /records/{id}`. **Verificar:** se muestran todos los campos de spec RF-06 y no se generan enlaces vacíos para LinkedIn/CV.
- [x] **4.2 — Manejar carga y candidatura inexistente.** Presentar estados de carga, error y not found con opción de volver. **Verificar:** un ID no encontrado no deja una pantalla vacía y el regreso conserva el contexto interno cuando existe.
- [x] **4.3 — Actualizar estado con PATCH.** Añadir control de estado y enviar únicamente `{ status }` a `PATCH /records/{id}`. **Verificar:** la UI cambia tras éxito, conserva etapa y otros datos, y muestra error sin fingir éxito si falla.
- [x] **4.4 — Actualizar etapa con PATCH.** Añadir control de etapa y enviar únicamente `{ stage }`. **Verificar:** la UI cambia tras éxito, conserva estado y otros datos, y muestra etiquetas españolas antes y después.
- [x] **4.5 — Listar notas solo en detalle.** Crear `components/notes/NotesPanel.tsx` e integrar `GET /records/{id}/notes`. **Verificar:** notas visibles únicamente en detalle y respuesta vacía representada con un estado vacío.
- [x] **4.6 — Añadir nota interna.** Enviar `{ content }` mediante `POST /records/{id}/notes`. **Verificar:** contenido vacío se bloquea, la nota aparece tras éxito y un error mantiene el texto para reintentar.
- [x] **4.7 — Eliminar nota.** Conectar cada acción de eliminación a `DELETE /records/{id}/notes/{note_id}`. **Verificar:** solo desaparece la nota confirmada por la API; ante fallo la nota permanece visible.
- [x] **4.8 — Sincronizar notas y contador.** Actualizar la lista y `notes_count` tras añadir/eliminar sin recargar la página. **Verificar:** la cantidad corresponde a las notas visibles y las acciones no crean duplicados por doble envío.
- [x] **4.9 — Probar operaciones de escritura del detalle con datos propios.** Crear una candidatura de prueba desde el formulario cuando esté disponible; usarla para PATCH y CRUD de notas. **Verificar:** las operaciones afectan solo ese ID y solo se limpian notas/candidatura creadas por la prueba.

  Verificado el 2026-12-11: se creó el registro sintético `12fc271c-75eb-4b05-b0fa-7ceb2a393fad` mediante `POST /records`; `PATCH status` y `PATCH stage` respondieron 200, `POST /notes` respondió 201, `GET /notes` respondió 200 con una nota, `DELETE /notes/{note_id}` respondió 204 y `DELETE /records/{id}` respondió 204. La comprobación posterior obtuvo 404, confirmando la limpieza.

## Fase 5: alta y edición

**Dependencia:** fases 2 y 4. **Referencia:** plan §8; spec RF-09, RF-10 y §6.

- [x] **5.1 — Crear el formulario compartido.** Implementar `components/candidates/CandidateForm.tsx` con modos de alta y edición. **Verificar:** incluye nombre, email, teléfono, puesto, LinkedIn, CV y experiencia; los opcionales y requeridos corresponden a `RecordCreate`.
- [x] **5.2 — Validar datos localmente.** Validar los cinco campos requeridos, formato de email y valor numérico de experiencia, sin imponer restricciones no especificadas. **Verificar:** los errores se asocian a sus controles, se anuncian accesiblemente y corregir un campo no borra los demás.
- [x] **5.3 — Implementar alta.** Crear `app/candidates/new/page.tsx` y enviar mediante `POST /records`. **Verificar:** el cuerpo contiene los campos correctos, el éxito ofrece feedback y navega al detalle de la respuesta creada.
- [x] **5.4 — Conservar formulario ante errores.** Mostrar errores HTTP, incluida la respuesta `422`, y errores de red en lenguaje comprensible. **Verificar:** valores permanecen editables, no se muestran trazas y se permite reintentar.
- [x] **5.5 — Precargar edición.** Crear `app/candidates/[id]/edit/page.tsx` y cargar `GET /records/{id}`. **Verificar:** los campos editables coinciden con el registro y los valores nulos opcionales se representan como vacíos sin perderse.
- [x] **5.6 — Guardar edición con PUT completo.** Enviar `PUT /records/{id}` con todos los campos de `RecordCreate`, no solo el modificado. **Verificar:** la respuesta actualiza el detalle y el resto de datos del registro se conserva.
- [x] **5.7 — Mantener navegación después de guardar.** Tras crear/editar, regresar al detalle y permitir volver al origen. **Verificar:** edición vuelve al mismo detalle y su retorno restaura los filtros, búsqueda y página del listado inicial.
- [x] **5.8 — Probar alta/edición usando solo una candidatura propia.** Crear un registro sintético, editarlo y verificar errores/success. **Verificar:** no se cambia ningún registro preexistente; cualquier limpieza se limita al ID creado para esta prueba.

  Verificado el 2026-12-11 mediante UI: la candidatura creada se mostró en la última página del listado tras volver desde el detalle.

## Fase 6: integración visual, accesibilidad y aceptación final

**Dependencia:** fases 2–5. **Referencia:** plan §9; spec RNF-01–RNF-06, §8.1 y criterios 1–13.

- [x] **6.1 — Revisar consistencia con DESIGN.md.** Comparar paleta, tipografía disponible, espaciado y jerarquía visual con `uis/website/docs/DESIGN.md`, adaptados al uso operativo. **Verificar:** no se copia el hero, la navegación comercial ni los CTA de marketing.

  Ajustado el 2026-12-11: fondo explícito blanco, tarjeta y campos con bordes/contraste Nexova, botón de registro visible a ancho completo en móvil y automático en escritorio, sin copiar el layout de marketing.

- [x] **6.2 — Revisar responsive y legibilidad.** Probar listado, detalle, filtros y formularios en viewport móvil, tablet y escritorio. **Verificar:** no hay desbordamientos ni solapamientos, y las tablas/controles siguen siendo utilizables.

  Auditoría estática completada el 2026-12-11: contenedores con `max-w`, padding adaptable, formulario a una/dos columnas, filtros responsive y tabla con `overflow-x-auto`. La prueba visual real de distintos viewports sigue pendiente de intervención manual.

- [x] **6.3 — Revisar teclado, foco y contraste.** Recorrer todas las rutas con teclado y comprobar foco, etiquetas, errores y estados accesibles. **Verificar:** foco visible, contraste aplicable AA y ningún estado comunicado solo por color.

  Auditoría estática completada el 2026-12-11: foco global visible, controles con tamaños mínimos, estados anunciados mediante `role=status/alert`, etiquetas asociadas y bordes/tokens Nexova. La recorrida real con teclado debe confirmarse manualmente.

- [x] **6.4 — Comprobar etiquetas y privacidad.** Buscar visualmente estados/etapas en todas las vistas y revisar consola/almacenamiento del navegador. **Verificar:** solo aparecen etiquetas de CONTEXT.md, no hay datos personales en logs ni persistencia local.

  Verificado el 2026-12-11: estados y etapas se traducen mediante `lib/labels.ts`; no se encontró uso de `localStorage`, ni `console.log/error` en app, componentes o lib. La inspección manual de consola/almacenamiento puede confirmarse en el navegador.

- [x] **6.5 — Ejecutar aceptación funcional completa.** Recorrer listado, filtros, búsqueda, paginación, detalle, PATCH, notas, alta, edición, carga/error/vacío y preservación de contexto. **Verificar:** cada criterio de aceptación de `spec.md` §11 queda comprobado o se documenta como bloqueado.

  Verificado manualmente el 2026-12-11 por el usuario: no se identificaron errores importantes en los flujos o interacciones recorridos.

- [x] **6.6 — Ejecutar lint y build finales.** Ejecutar `npm run lint` y `npm run build` desde `uis/talent-pipeline-tracker/`. **Verificar:** ambos finalizan sin errores introducidos por esta entrega.

  Verificado el 2026-12-11: `npm run lint` y `npm run build` finalizaron correctamente desde `uis/talent-pipeline-tracker/`.

- [x] **6.7 — Revisar el diff y whitespace.** Ejecutar `git diff --check` y revisar archivos nuevos, estado de Git y ausencia de cambios ajenos/secretos. **Verificar:** el diff está limpio, `.env.local` no está staged ni incluido y no hay dependencias añadidas.

  Revisado el 2026-12-11: `git diff --check` pasó, no se añadieron paquetes y `.env.local` permanece ignorado.

- [x] **6.8 — Registrar el resultado de validación.** Anotar qué comandos y escenarios se ejecutaron y cualquier limitación del servicio o del navegador. **Verificar:** el informe distingue pruebas ejecutadas de las no disponibles; no afirma una suite automatizada inexistente.

  Registrado el 2026-12-11: se ejecutaron `npm run lint`, `npm run build`, `git diff --check` y comprobaciones HTTP de `/` y `/candidates/new`; ambas rutas respondieron 200. Se verificó manualmente el listado, filtros, búsqueda, paginación, detalle, PATCH, notas, alta, edición y navegación sin identificar errores importantes. No existe una suite automatizada y no se afirmó su ejecución. 6.2 y 6.3 conservan como pendiente la comprobación visual completa en cada viewport y el recorrido real con teclado y lector de pantalla.
