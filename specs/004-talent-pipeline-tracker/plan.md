# Plan de implementación: Talent Pipeline Tracker de Nexova

**Funcionalidad:** `003-talent-pipeline-tracker`
**Estado:** Propuesta; no acredita implementación ni validaciones ejecutadas.
**Alcance:** Implementar y validar el frontend de `spec.md` en `uis/talent-pipeline-tracker/`, usando la API Talent Tracker compartida. No incluye backend, cambios en la API ni dependencias nuevas.

## 1. Referencias y reglas de trabajo

- [spec.md](./spec.md) establece alcance funcional, contratos, arquitectura objetivo y criterios de aceptación.
- [CONTEXT.md](./CONTEXT.md) es la fuente de los valores de estado/etapa y de sus etiquetas en español. Los valores crudos no deben aparecer en la UI.
- [DESIGN.md](../../uis/website/docs/DESIGN.md) aporta los principios visuales de Nexova, adaptados al uso operativo descrito en `spec.md`.
- La documentación oficial consultada para la API es [OpenAPI](https://playground.4geeks.com/tracker/api/v1/openapi.json) y su [interfaz Swagger](https://playground.4geeks.com/tracker/api/v1/docs). La estructura real de algunas respuestas queda pendiente de verificación.
- Antes de usar APIs del framework, consultar las guías locales correspondientes a Next.js 16 en `uis/talent-pipeline-tracker/node_modules/next/dist/docs/`; sus convenciones pueden diferir de versiones anteriores.
- Mantener los cambios dentro del alcance autorizado. No añadir paquetes, scripts de pruebas ni infraestructura; preservar cambios existentes y no incluir `.env.local` en Git.
- La API es compartida por el curso. Las pruebas de lectura pueden usar registros existentes; las escrituras deben limitarse a candidaturas creadas por la propia prueba. Nunca modificar ni borrar registros ajenos.

## 2. Estado inicial y decisiones

- La app usa Next.js App Router, React, TypeScript y Tailwind CSS. La configuración y dependencias están en `uis/talent-pipeline-tracker/package.json` y archivos de configuración vecinos.
- El código inicial es el scaffold de Next.js. `app/page.tsx`, `app/layout.tsx` y `app/globals.css` existen; no hay aún componentes del tracker ni cliente de API.
- La variable local `NEXT_PUBLIC_API_URL` apunta a `https://playground.4geeks.com/tracker/api/v1`. `.env.local` está ignorado por Git y no debe forzarse al repositorio.
- Los scripts disponibles declarados por la app son `npm run dev`, `npm run build`, `npm start` y `npm run lint`. No se declara una suite de tests ni un script propio de typecheck.
- El OpenAPI define las rutas, los tipos de escritura y `RecordOut`, así como los parámetros de listado. No define el esquema de respuesta de `GET /records` ni los modelos de respuesta de notas. La fase 1 resuelve esas lagunas mediante consultas seguras antes de fijar los tipos correspondientes.
- No se expondrá en la interfaz `DELETE /records/{id}` aunque la API publique esa ruta. La UI sí debe permitir eliminar notas según el alcance funcional.

## 3. Dependencias entre fases

| Fase                         | Depende de  | Resultado que desbloquea                                   |
| ---------------------------- | ----------- | ---------------------------------------------------------- |
| 1. Contratos y API           | Ninguna     | Tipos verificados y decisiones sobre respuestas/paginación |
| 2. Fundamentos y cliente     | Fase 1      | Capa tipada de peticiones y base visual                    |
| 3. Listado                   | Fase 2      | Búsqueda, filtros, paginación y contexto navegable         |
| 4. Detalle, pipeline y notas | Fases 2 y 3 | Flujo completo de consulta y actualización de candidatura  |
| 5. Alta y edición            | Fases 2 y 4 | Gestión de candidaturas con formularios compartidos        |
| 6. Revisión transversal      | Fases 2–5   | Accesibilidad, consistencia visual y cierre de criterios   |

Las comprobaciones de accesibilidad y diseño comienzan en la fase 2 y se repiten al integrar cada vista; la fase 6 verifica el conjunto.

## 4. Fase 1: cerrar y verificar el contrato de la API

**Objetivo:** eliminar las incertidumbres de `spec.md` §4.3 y fijar los tipos de transporte antes de escribir los servicios.

**Trabajo:**

1. Releer OpenAPI vigente y verificar `RecordCreate`, `RecordPatch`, `RecordOut`, parámetros de `GET /records` y respuestas HTTP.
2. Con peticiones GET, comprobar el formato real del listado, su paginación y la forma de las notas. Usar un ID existente solo para lectura; no asumir que el listado contiene todas las candidaturas en una respuesta.
3. Confirmar cómo se representan `linkedin_url`, `cv_url`, las fechas, el número de notas y los errores de validación.
4. Registrar las decisiones que afectan a `RecordsListResponse`, `NoteOut` y el comportamiento de paginación. Si el servicio y OpenAPI discrepan, dejar constancia y usar el contrato observado/documentado que permita implementar sin inferencias silenciosas.

**Validación:** comparar respuestas observadas con OpenAPI; comprobar parámetros de listado sin realizar mutaciones. No probar `POST`, `PUT`, `PATCH` o `DELETE` con candidaturas ajenas.

**Salida:** contrato confirmado que permite declarar todos los tipos de `types/api.ts` y definir cómo recorrer páginas.

## 5. Fase 2: fundamentos, tipos, servicios y sistema visual

**Dependencia:** fase 1.

**Trabajo:**

1. Crear `types/api.ts` con los tipos de petición/respuesta verificados y las uniones `RecordStatus` y `RecordStage` limitadas a `CONTEXT.md`.
2. Crear `lib/api-client.ts` para construir URLs desde `NEXT_PUBLIC_API_URL`, enviar y leer JSON, tratar respuestas sin cuerpo como `204`, y normalizar errores HTTP y de red. No registrar información personal ni exponer trazas técnicas.
3. Crear `lib/records-api.ts` con funciones tipadas para listar, obtener, crear, reemplazar y actualizar registros. Serializar query parameters con `URLSearchParams`.
4. Crear `lib/notes-api.ts` para listar, añadir y eliminar notas con sus contratos verificados.
5. Crear `lib/labels.ts` como fuente única de etiquetas UI para estados y etapas. Las peticiones continúan usando los valores originales de la API.
6. Adaptar `app/layout.tsx` y `app/globals.css` al sistema de Nexova descrito en `DESIGN.md`: paleta, tipografía disponible, ritmo de espaciado, foco y responsive, sin replicar el layout de marketing.
7. Crear componentes UI reutilizables para carga/error/vacío y etiquetas. Mantener el layout como Server Component cuando sea posible; introducir componentes cliente solo donde la interacción lo requiera.

**Validación:** revisar que las funciones usan la URL local configurada, probar lectura de listado/detalle/notas, errores de red y respuesta `204`; ejecutar `npm run lint` y `npm run build` desde `uis/talent-pipeline-tracker/`.

## 6. Fase 3: listado, filtros, búsqueda y navegación

**Dependencia:** fase 2.

**Trabajo:**

1. Sustituir `app/page.tsx` para mostrar el listado de `GET /records` con nombre, puesto, estado y etapa.
2. Crear `components/candidates/CandidateList.tsx`, `CandidateFilters.tsx` y `components/ui/StatusStageLabel.tsx` para representar filas, controles y etiquetas accesibles.
3. Tratar `status`, `stage`, `search`, `page` y `limit` como estado serializado en la URL. Sincronizar filtros y búsqueda mediante `useSearchParams` y navegación App Router; consultar primero la guía local Next.js 16 sobre componentes cliente, suspense y navegación con search params.
4. Usar los filtros/búsqueda del endpoint según contrato y permitir acceder a todas las páginas sin asumir un límite de 20 registros. Reiniciar la página cuando cambien los criterios si corresponde al contrato confirmado.
5. Enlazar cada candidatura con `/candidates/[id]` y guardar un retorno interno que preserve filtros, búsqueda, página y límite.

**Validación:** probar filtros individualmente y combinados, búsqueda por nombre/email, query parameters válidos e inválidos, cambio de página, lista vacía, errores y reintento. Confirmar que navegar al detalle no provoca recarga completa y que el enlace de retorno restablece el listado.

## 7. Fase 4: detalle, actualización de estado/etapa y notas

**Dependencia:** fases 2 y 3.

**Trabajo:**

1. Crear `app/candidates/[id]/page.tsx` y `components/candidates/CandidateDetail.tsx` para obtener `GET /records/{id}` y mostrar los campos indicados en RF-06 de `spec.md`.
2. Incluir controles independientes para estado y etapa. Enviar `PATCH /records/{id}` con solo el campo modificado; conservar los demás valores y presentar feedback.
3. Crear `components/notes/NotesPanel.tsx` para listar, añadir y eliminar notas usando `lib/notes-api.ts`. Las notas solo se presentan en el detalle.
4. Actualizar el detalle y `notes_count` tras mutaciones exitosas sin recargar la página. Ante un fallo, conservar los datos mostrados y permitir reintentar.
5. Manejar IDs inexistentes y regreso al listado con el contexto original; si se abrió el detalle directamente, regresar a `/`.

**Validación:** GET de detalle y notas, estado sin notas, ID inexistente, PATCH solo de estado y solo de etapa, error de red y error HTTP. Para POST/DELETE de notas, usar una candidatura creada por la prueba y limpiar únicamente las notas creadas por ella.

## 8. Fase 5: alta y edición de candidaturas

**Dependencia:** fases 2 y 4.

**Trabajo:**

1. Crear `components/candidates/CandidateForm.tsx` reutilizable con modos de alta y edición.
2. Crear `app/candidates/new/page.tsx` con los campos de `RecordCreate` y envío mediante `POST /records`.
3. Crear `app/candidates/[id]/edit/page.tsx`, precargar el registro y enviar el cuerpo completo mediante `PUT /records/{id}`.
4. Validar `full_name`, `email`, `phone`, `position` y `experience_years` conforme al contrato; mantener LinkedIn y CV opcionales. No imponer restricciones adicionales que no estén definidas por la API/spec.
5. Mostrar errores del servidor en lenguaje claro, mantener las entradas tras errores `422` y mostrar confirmación tras éxito. Tras crear, abrir el detalle creado; tras editar, volver al detalle manteniendo el origen del listado.

**Validación:** probar validación local, error `422`, error de red, alta y edición exitosas. Las escrituras se hacen únicamente sobre una candidatura de prueba creada por el flujo; cualquier limpieza debe afectar solo a ese ID. No ofrecer al usuario una acción de eliminar candidatura.

## 9. Fase 6: integración visual, accesibilidad y aceptación final

**Dependencia:** fases 2–5.

**Trabajo:**

1. Recorrer todos los criterios de aceptación de `spec.md` §11 y requisitos funcionales RF-01–RF-12.
2. Verificar los tres estados asíncronos para cada lectura/mutación, estados vacíos, reintentos, actualización tras mutación y prevención de doble envío.
3. Revisar visualmente móvil, tablet y escritorio; adaptar el diseño de `DESIGN.md` al uso operativo del tracker. No usar `#D5DFE6` como único borde necesario para identificar controles; verificar contraste, foco, teclado, etiquetas y anuncios accesibles.
4. Confirmar que los valores de estado/etapa mostrados están traducidos en todas las vistas, mensajes y controles; confirmar que las notas no aparecen en el listado.
5. Revisar privacidad de consola y almacenamiento, ausencia de dependencias nuevas y ausencia de modificaciones ajenas en Git.

**Validación:** ejecutar `npm run lint`, `npm run build` y las comprobaciones manuales descritas. No existe runner de tests declarado, por lo que no se añadirá ni se afirmará ejecución de una suite automatizada. Ejecutar `git diff --check` y revisar el diff completo antes de cerrar.

## 10. Guía pedagógica: archivos y tecnologías

La estructura propuesta se deriva de `spec.md` §7. Los archivos marcados como existentes se reutilizan; los demás se crean solo cuando su fase los necesita.

| Archivo/carpeta                              | Función                                               | Tecnología/concepto                                                                                          |
| -------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `uis/talent-pipeline-tracker/app/layout.tsx` | Marco compartido y metadata de las rutas.             | Next.js App Router; Server Component por defecto.                                                            |
| `app/page.tsx`                               | Página `/` que compone el listado.                    | Ruta App Router; UI interactiva aislada en componentes cliente para query params.                            |
| `app/candidates/[id]/page.tsx`               | Detalle de una candidatura identificada por la URL.   | Ruta dinámica de App Router y parámetro `id`.                                                                |
| `app/candidates/new/page.tsx`                | Formulario para registrar una candidatura.            | Página App Router; operación `POST`.                                                                         |
| `app/candidates/[id]/edit/page.tsx`          | Formulario precargado para corregir datos.            | Ruta dinámica; operación `PUT`.                                                                              |
| `app/loading.tsx` y `app/error.tsx`          | Estados de carga y captura de errores de ruta.        | Convenciones de loading/error boundaries de Next.js 16; consultar las guías locales antes de implementarlos. |
| `app/globals.css`                            | Estilos globales y tokens visuales de la aplicación.  | Tailwind CSS ya instalado y CSS global.                                                                      |
| `components/candidates/`                     | Listado, filtros, detalle y formulario reutilizables. | Componentes React; reciben datos/acciones y dejan las llamadas HTTP a servicios.                             |
| `components/notes/NotesPanel.tsx`            | Visualización y acciones de notas dentro del detalle. | React y estados locales de interacción.                                                                      |
| `components/ui/`                             | Estados asíncronos y etiquetas de estado/etapa.       | Componentes React semánticos y accesibles.                                                                   |
| `lib/api-client.ts`                          | Base común de `fetch`, URL, serialización y errores.  | Fetch API del navegador, TypeScript y `async`/`await`.                                                       |
| `lib/records-api.ts`                         | Funciones para leer y mutar registros.                | Módulo TypeScript por recurso REST.                                                                          |
| `lib/notes-api.ts`                           | Funciones para leer, crear y borrar notas.            | Módulo TypeScript por recurso REST.                                                                          |
| `lib/labels.ts`                              | Traducción de valores API a etiquetas de UI.          | Mapas TypeScript; evita etiquetas divergentes.                                                               |
| `types/api.ts`                               | Tipos de todas las solicitudes y respuestas.          | TypeScript; contratos basados en OpenAPI y respuestas verificadas.                                           |
| `.env.local`                                 | Configuración local de `NEXT_PUBLIC_API_URL`.         | Variables de entorno Next.js; ignorado por Git, sin secretos.                                                |
| `package.json` y `package-lock.json`         | Scripts y dependencias actuales de la aplicación.     | npm; no añadir dependencias ni modificar versiones por esta entrega.                                         |

No se requiere un `hooks/`, store global, API Route de Next.js ni abstracción adicional mientras el estado local de React y los módulos `lib/` mantengan el flujo claro.

## 11. Criterio de finalización

La entrega puede considerarse implementada cuando se cumplan todos los criterios de aceptación de `spec.md` §11, pasen `npm run lint` y `npm run build`, se completen las comprobaciones manuales de API/UI sin modificar datos ajenos y se informe claramente de cualquier verificación bloqueada. Este plan no acredita que se haya implementado o validado código.
