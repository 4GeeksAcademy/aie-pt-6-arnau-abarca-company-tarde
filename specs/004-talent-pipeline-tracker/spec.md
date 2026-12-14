# Especificación: Talent Pipeline Tracker de Nexova

**Identificador:** 003-talent-pipeline-tracker
**Estado:** Propuesta funcional, sin implementación
**Alcance:** Aplicación frontend interna para consultar y gestionar candidaturas usando la API Talent Tracker compartida de 4Geeks. No incluye backend propio ni cambios en la API.

## 1. Objetivo y fuentes

La herramienta permitirá al equipo de selección revisar candidaturas, consultar su detalle, actualizar estado y etapa, gestionar notas y registrar o corregir datos. Debe conservar los filtros y la búsqueda al navegar desde el listado al detalle y volver.

Fuentes y precedencia:

- [CONTEXT.md](./CONTEXT.md) define el caso de uso Nexova, los valores de estado y etapa y las etiquetas que debe mostrar la interfaz.
- El OpenAPI publicado en [la documentación de la API](https://playground.4geeks.com/tracker/api/v1/docs) y en [openapi.json](https://playground.4geeks.com/tracker/api/v1/openapi.json) define las rutas y los contratos técnicos disponibles.
- Este documento concreta el comportamiento del frontend. Si una respuesta no está descrita por OpenAPI, no se debe inventar su estructura: hay que verificarla antes de implementar el adaptador.

La API es compartida por los contextos del curso. No se deben borrar ni modificar candidaturas que no haya creado el usuario de la herramienta.

## 2. Usuarios e historias

- Como consultor de selección, quiero revisar las candidaturas y filtrar por estado y etapa para priorizar mi trabajo.
- Como consultor, quiero buscar por nombre o email y abrir una candidatura sin perder los filtros ni la página del listado.
- Como consultor, quiero ver el perfil completo y actualizar su estado o etapa desde el detalle.
- Como consultor, quiero registrar notas internas en una candidatura y eliminar una nota cuando deja de ser necesaria.
- Como consultor, quiero registrar una candidatura nueva y corregir los datos de una existente.

## 3. Plataforma y configuración

- Usar Next.js App Router, React, TypeScript y Tailwind CSS, con las dependencias ya declaradas por `uis/talent-pipeline-tracker/package.json`.
- La base de API se obtiene de `NEXT_PUBLIC_API_URL`, configurada localmente como `https://playground.4geeks.com/tracker/api/v1` en `.env.local`.
- La variable es una URL pública y no debe contener secretos. `.env.local` está ignorado por Git; no se debe forzar su inclusión en el repositorio.
- Todas las llamadas al servicio externo se hacen de forma asíncrona con `async`/`await`. No se añade backend, proxy propio ni nueva dependencia.

## 4. Contrato de la API

La base de rutas es `https://playground.4geeks.com/tracker/api/v1`. Las rutas de esta sección son relativas a dicha base. Los nombres de campos de la API son `snake_case` y deben mantenerse en el contrato TypeScript; la UI puede usar nombres idiomáticos internamente mediante un adaptador tipado si aporta claridad.

### 4.1 Rutas incluidas

| Operación                 | Ruta                                   | Contrato conocido                                                                                                                                                                                                      |
| ------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Listar candidaturas       | `GET /records`                         | Parámetros opcionales `status`, `stage`, `search`, `page` y `limit`. `page` es entero >= 1 y por defecto 1; `limit` es entero >= 1 y por defecto 20, sin máximo documentado. `search` busca por `full_name` o `email`. |
| Ver detalle               | `GET /records/{id}`                    | `id` es un parámetro de ruta. Devuelve un registro de candidatura.                                                                                                                                                     |
| Crear candidatura         | `POST /records`                        | Cuerpo `RecordCreate`; respuesta documentada como `RecordOut` con HTTP 201.                                                                                                                                            |
| Reemplazar datos          | `PUT /records/{id}`                    | Cuerpo `RecordCreate`; respuesta documentada como `RecordOut` con HTTP 200.                                                                                                                                            |
| Actualizar estado o etapa | `PATCH /records/{id}`                  | Cuerpo `RecordPatch`; respuesta documentada como `RecordOut` con HTTP 200.                                                                                                                                             |
| Listar notas              | `GET /records/{id}/notes`              | Lista asociada al registro; OpenAPI no define el esquema de respuesta.                                                                                                                                                 |
| Añadir nota               | `POST /records/{id}/notes`             | Cuerpo `NoteCreate`; respuesta HTTP 201, sin esquema de respuesta documentado.                                                                                                                                         |
| Eliminar nota             | `DELETE /records/{id}/notes/{note_id}` | Respuesta HTTP 204 sin cuerpo.                                                                                                                                                                                         |

La API también publica `DELETE /records/{id}`, pero la interfaz no debe ofrecer eliminación de candidaturas: no está solicitada y los datos pertenecen a un servicio compartido.

### 4.2 Tipos derivados del contrato

Los tipos enumerados de estado y etapa se restringen a los valores del contexto:

```ts
type RecordStatus = "received" | "in_progress" | "selected" | "discarded";

type RecordStage =
  | "pending"
  | "review"
  | "personal_interview"
  | "technical_interview"
  | "offer_presented";
```

`RecordCreate` debe reflejar el esquema publicado:

```ts
interface RecordCreate {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url?: string | null;
  cv_url?: string | null;
  experience_years: number;
}
```

Los campos requeridos son `full_name`, `email`, `phone`, `position` y `experience_years`. Los enlaces de LinkedIn y CV son opcionales y aceptan `null`.

`RecordOut` debe incluir todos los campos documentados: `id`, `full_name`, `email`, `phone`, `position`, `linkedin_url`, `cv_url`, `status`, `stage`, `experience_years`, `notes_count`, `applied_at` y `updated_at`. `applied_at` y `updated_at` son fechas en formato string recibido de la API; el frontend debe tratarlas como fechas de transporte y formatearlas solo al mostrarlas.

`RecordPatch` solo permite `status` y/o `stage`; ambos son opcionales. Una actualización de una propiedad no debe sobrescribir la otra.

`NoteCreate` contiene `content: string`, requerido con longitud mínima de un carácter.

### 4.3 Contratos incompletos que deben comprobarse

El OpenAPI consultado no describe el esquema de respuesta `200` de `GET /records` ni los esquemas de respuesta de las rutas de notas. Tampoco ofrece un tipo de respuesta `NoteOut`. Antes de implementar esas operaciones se debe comprobar en la documentación vigente la forma real de la lista, la paginación y los campos de una nota, y declarar sus tipos TypeScript sin aproximaciones silenciosas.

El OpenAPI sí declara respuestas `422` con `HTTPValidationError` para entradas inválidas. La interfaz debe mostrar un mensaje comprensible y conservar los valores del formulario. También debe manejar respuestas HTTP de error, errores de red y registros inexistentes sin filtrar cuerpos técnicos o mostrar una pantalla vacía.

## 5. Requisitos funcionales

- **RF-01. Listado (`/`):** cargar candidaturas desde `GET /records` y mostrar nombre completo, puesto, estado y etapa en una tabla o lista escaneable. `notes_count` puede mostrarse como dato auxiliar, sin sustituir los campos requeridos.
- **RF-02. Filtros y búsqueda:** permitir filtrar por `status` y `stage` y buscar por nombre o email. El estado de esos controles se refleja en query parameters `status`, `stage`, `search`, `page` y `limit`; los parámetros omitidos conservan los valores por defecto de la API. Cambiar controles actualiza la URL y los resultados sin recarga completa.
- **RF-03. Paginación:** respetar los parámetros `page` y `limit` del endpoint. Todas las candidaturas deben ser accesibles aunque superen el tamaño de página; la UI no debe asumir que la respuesta por defecto de 20 registros es el conjunto completo. La forma del indicador de páginas depende de verificar la respuesta real, pendiente según RF-12.
- **RF-04. Etiquetas legibles:** traducir los valores crudos de `status` y `stage` según `CONTEXT.md`. Ninguna vista, control, texto de accesibilidad ni mensaje debe presentar los valores crudos de la API al usuario.
- **RF-05. Navegación con contexto:** cada fila enlaza al detalle mediante una ruta App Router, sin recarga completa. La navegación al detalle y la acción para volver conservan filtros, búsqueda, página y límite del listado de origen. Si se abre un detalle directamente, «Volver al listado» conduce a `/` sin filtros. La URL de retorno debe limitarse a rutas internas de la aplicación.
- **RF-06. Detalle (`/candidates/[id]`):** cargar con `GET /records/{id}` y mostrar nombre, email, teléfono, puesto, LinkedIn, enlace al CV, años de experiencia, estado, etapa y fecha de aplicación. Los campos opcionales sin valor se presentan de forma clara, sin crear enlaces vacíos. `updated_at` e `id` pueden ofrecerse como metadatos secundarios, no sustituir la información pedida.
- **RF-07. Actualización de pipeline:** incluir controles independientes para estado y etapa. Enviar `PATCH /records/{id}` con solo la propiedad modificada. Tras éxito, actualizar el detalle en memoria con la respuesta o volver a cargar el registro; mostrar feedback de éxito o error.
- **RF-08. Notas internas:** el bloque de notas solo aparece en el detalle. Cargar con `GET /records/{id}/notes`, crear con `POST /records/{id}/notes` enviando `{ content }` y eliminar una nota concreta con `DELETE /records/{id}/notes/{note_id}`. Tras cada mutación, actualizar las notas visibles y `notes_count` sin recargar la página. No mostrar notas en el listado.
- **RF-09. Alta (`/candidates/new`):** proporcionar formulario para los campos de `RecordCreate`. Validar localmente los campos requeridos y el formato de email antes de enviar. Enviar con `POST /records`; mostrar errores de validación devueltos por la API y feedback de éxito o error. Tras el alta correcta, navegar al detalle del registro creado.
- **RF-10. Edición (`/candidates/[id]/edit`):** precargar el registro con `GET /records/{id}` y permitir editar los campos de `RecordCreate`. Validar como en el alta y enviar el cuerpo completo mediante `PUT /records/{id}`. Tras éxito, actualizar el estado de la aplicación y regresar al detalle, conservando el contexto de retorno al listado.
- **RF-11. Estados asíncronos:** cada lectura y mutación presenta estado pendiente, resultado satisfactorio o error. Las lecturas diferencian también un resultado vacío. Deshabilitar solo la acción que está enviándose para evitar duplicados, sin bloquear navegación innecesariamente.
- **RF-12. Contrato de listado y notas:** antes de escribir los adaptadores, verificar en OpenAPI/documentación vigente el formato de respuesta real de `GET /records` y de las rutas de notas. Los tipos y el manejo de páginas deben corresponder a ese formato verificado.

## 6. Validaciones y manejo de formularios

- Nombre, email, teléfono y puesto son obligatorios; `experience_years` debe ser un valor numérico válido. `linkedin_url` y `cv_url` son opcionales y pueden estar vacíos o ser nulos según el contrato.
- Usar la validación `email` del contrato y devolver los errores de campo en lenguaje claro. No imponer límites de experiencia, formatos telefónicos ni reglas de URL que no estén definidos por la API o el contexto.
- `PUT` requiere enviar el cuerpo completo de `RecordCreate`, incluso cuando se modifica un solo campo. `PATCH` se reserva para los campos `status` y `stage`.
- La nota debe tener al menos un carácter según `NoteCreate`; el error `422` no debe borrar el texto introducido.
- El estado de envío evita la doble activación de una misma operación y anuncia el resultado junto al formulario o control correspondiente.

## 7. Estructura objetivo de archivos

La siguiente estructura describe los archivos de aplicación que se implementarán dentro de `uis/talent-pipeline-tracker/`; no afirma que ya existan. Se conserva `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` y la configuración actual del proyecto. No se añaden dependencias.

```text
uis/talent-pipeline-tracker/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── loading.tsx
│   ├── error.tsx
│   ├── globals.css
│   └── candidates/
│       ├── new/
│       │   └── page.tsx
│       └── [id]/
│           ├── page.tsx
│           └── edit/
│               └── page.tsx
├── components/
│   ├── candidates/
│   │   ├── CandidateList.tsx
│   │   ├── CandidateFilters.tsx
│   │   ├── CandidateDetail.tsx
│   │   └── CandidateForm.tsx
│   ├── notes/
│   │   └── NotesPanel.tsx
│   └── ui/
│       ├── AsyncState.tsx
│       └── StatusStageLabel.tsx
├── lib/
│   ├── api-client.ts
│   ├── records-api.ts
│   ├── notes-api.ts
│   └── labels.ts
├── types/
│   └── api.ts
└── .env.local                 # local, ignored by Git
```

- `lib/api-client.ts` centraliza la URL base, la serialización JSON, `fetch`, errores HTTP/red y cabeceras; no replica lógica en componentes.
- `lib/records-api.ts` implementa las llamadas a registros y construye query parameters con `URLSearchParams`.
- `lib/notes-api.ts` implementa las rutas de notas una vez confirmado su tipo de respuesta.
- `types/api.ts` contiene tipos derivados del OpenAPI verificado (`RecordStatus`, `RecordStage`, `RecordCreate`, `RecordPatch`, `RecordOut`, `NoteCreate` y la respuesta real de notas/listado).
- `lib/labels.ts` concentra el mapeo de cada estado y etapa a su etiqueta española.
- Los componentes presentan datos y emiten acciones; no construyen URLs de API ni duplican etiquetas.
- Los formularios pueden compartir `CandidateForm.tsx` con modo de alta/edición, manteniendo las diferencias de `POST` y `PUT` en la página o capa de servicio.
- No se crea una API Route de Next.js, store global ni hook si los componentes pueden cubrir el flujo con estado local de React.

## 8. Requisitos no funcionales

- **RNF-01. Navegación:** usar enlaces y navegación del App Router; no realizar recargas completas para cambiar de ruta, filtros, búsqueda o datos tras una mutación.
- **RNF-02. Responsive:** listado, filtros, detalle y formularios deben seguir siendo utilizables en pantallas estrechas y escritorio, sin desbordamientos ni solapamientos.
- **RNF-03. Accesibilidad:** HTML semántico, etiquetas asociadas, teclado, foco visible, estados y errores anunciados a tecnologías de asistencia y contraste suficiente. Los colores no son el único indicador de estado.
- **RNF-04. Tipado:** definir tipos para todo contrato de datos recibido o enviado por la API; no usar `any` para ocultar esquemas desconocidos. Resolver los esquemas incompletos señalados en RF-12 antes de fijar sus tipos de respuesta.
- **RNF-05. Dependencias:** mantener las dependencias existentes de Next.js, React, TypeScript y Tailwind CSS; no añadir librerías de estado, formularios, validación, HTTP o componentes.
- **RNF-06. Errores y privacidad:** no exponer trazas técnicas en la UI, no registrar datos personales en consola y no almacenar candidaturas en `localStorage` ni en otro almacenamiento del navegador.

### 8.1 Consistencia visual con la web de Nexova

- Usar [DESIGN.md](../../uis/website/docs/DESIGN.md) como referencia del sistema visual de marca: paleta primaria y acento, tipografía Inter con sus alternativas disponibles, ritmo de espaciado de 8 px, diseño responsive y estados visibles de foco.
- Adaptar esos principios a una herramienta interna de trabajo: priorizar densidad legible, lectura rápida de tablas, filtros, formularios y detalle. No replicar la composición de marketing, el hero, la navegación comercial ni los textos/CTA de la landing o del formulario de registro.
- Mantener contraste mínimo WCAG 2.2 AA: 4.5:1 para texto normal y 3:1 para texto grande y componentes visuales. El token `#D5DFE6` documentado como borde no alcanza por sí solo el contraste requerido sobre blanco o `#F5F8FA`; no usarlo como único límite de controles. Mantener el foco claramente visible, por ejemplo con el acento `#087F78`, y no comunicar estados únicamente mediante color.
- Tratar tamaños y utilidades Tailwind de DESIGN.md como valores de referencia, no como equivalencias garantizadas: comprobar el tamaño CSS real al implementar. Las escalas de hero no se aplican automáticamente a encabezados compactos del tracker.
- Aplicar el lenguaje visual sin copiar estructuras o datos de otras vistas. No añadir paquetes ni solicitar recursos externos para reproducir la marca; usar las fuentes y recursos locales ya disponibles o las alternativas indicadas en DESIGN.md.

## 9. Casos límite

- El listado está vacío: mostrar estado vacío, no error.
- Falla la carga, búsqueda, filtro, detalle o notas: mostrar error y una acción para reintentar sin perder los parámetros del listado.
- El usuario solicita un `id` inexistente o inválido: mostrar not found/error dentro de la aplicación y un enlace de regreso que preserve el origen si existe.
- Una respuesta de lista contiene más de 20 elementos: no truncar silenciosamente los resultados ni afirmar que se cargó el conjunto entero.
- Query parameters ausentes, repetidos o con valores no admitidos: normalizar de forma segura; no enviar estados/etapas desconocidos y restaurar valores válidos en la UI.
- Búsqueda vacía: quitar `search` de la URL y volver al listado sin búsqueda.
- Falla una mutación o devuelve `422`: mantener el formulario y sus valores; no reflejar cambios optimistas que no haya confirmado la API.
- Se actualiza solo estado o etapa: conservar la propiedad no modificada y el resto de datos del registro.
- Una candidatura no tiene LinkedIn o CV: no renderizar enlace vacío.
- No hay notas: mostrar estado vacío específico. Fallar al añadir/eliminar una nota no debe ocultar las notas ya cargadas.
- La navegación al detalle parte de un listado filtrado y paginado: volver restablece exactamente ese contexto; una URL de retorno externa no se acepta.

## 10. Fuera de alcance

- Backend propio, base de datos, autenticación, permisos, API Route/proxy de Next.js o adaptación del servicio remoto.
- Eliminar candidaturas (`DELETE /records/{id}`), exportar datos, importar archivos, adjuntar CV o cambiar el estado de una candidatura desde el listado.
- IA, puntuación, ranking, deduplicación, recomendaciones o automatización de decisiones.
- Cambiar nombres de recursos/campos de la API, traducir valores enviados al servidor o modificar los valores definidos en `CONTEXT.md`.
- Añadir dependencias, crear una suite de tests o scripts no solicitados.

## 11. Criterios de aceptación

1. `/` lista candidaturas de `GET /records` mostrando nombre, puesto, estado y etapa con etiquetas españolas; permite filtrar por estado/etapa y buscar por nombre/email.
2. Los controles del listado reflejan `status`, `stage`, `search`, `page` y `limit` en la URL y operan sin recarga completa.
3. La paginación no omite candidaturas y el listado no presupone que los 20 registros por defecto sean todos los existentes.
4. Desde el listado se abre `/candidates/[id]` sin recarga y se puede volver al mismo estado de filtros, búsqueda y página.
5. El detalle muestra todos los campos indicados en RF-06; una candidatura inexistente tiene un estado de error/not found recuperable.
6. Estado y etapa se actualizan por `PATCH /records/{id}` con un cuerpo parcial que contiene solo el campo modificado, y la vista refleja el resultado sin recargar.
7. El panel de notas solo aparece en detalle y permite listar, crear y eliminar usando las rutas especificadas; los datos visibles se actualizan tras éxito.
8. Alta usa `POST /records` y edición usa `PUT /records/{id}` con validación de los cinco campos requeridos; ambas muestran feedback de éxito/error y conservan entradas ante fallos.
9. Cada operación asíncrona presenta carga, éxito y error; las lecturas incluyen estado vacío cuando corresponda y las acciones ofrecen reintento donde sea posible.
10. Los tipos TypeScript reflejan el OpenAPI y el contexto de la API. Las respuestas de lista/notas se tipan solo tras verificar su forma real.
11. El código respeta la estructura objetivo de la sección 7, App Router, TypeScript y Tailwind instalados, sin dependencias nuevas.
12. No se implementa ni expone la eliminación de candidaturas, ni se cambian datos del backend fuera de las acciones expresamente requeridas.
13. La interfaz mantiene los tokens y principios visuales aplicables de `uis/website/docs/DESIGN.md`, adaptados al uso operativo del tracker, y verifica contraste, foco y legibilidad sin copiar el layout de la landing.

## 12. Validación prevista

La implementación posterior debe comprobar las rutas y flujos con la API disponible, estados de carga/error/vacío, filtros y preservación de query parameters, formularios válidos e inválidos y accesibilidad básica de teclado. No se debe ejecutar una prueba destructiva contra datos compartidos; las pruebas de escritura deben usar candidaturas creadas para la prueba y limpiar solo los datos que esta haya creado.

Este documento define alcance y criterios; no registra implementación ni resultados de validación.
