# Especificacion: Backoffice de analisis de incidencias

**Identificador:** 007-backoffice-incident-analyzer

**Estado:** Implementado; las comprobaciones observadas y sus límites se describen en la documentación del backoffice y en el registro de progreso (2026-12-18).

**Alcance:** Aplicacion frontend interna en `uis/backoffice/` para cargar el CSV de incidencias, mostrar sus metricas agregadas y descargar el ultimo resultado desde la API Nexova.

**Fuentes:**

- [Especificacion del backend](../006-backend-incident-analyzer/spec.md)
- [Especificacion del analizador](../005-analizador-archivo-incidentes/spec.md)
- [Sistema visual Nexova](../../uis/website/docs/DESIGN.md)
- [README de interfaces](../../uis/README.es.md)

## 1. Objetivo

Crear una herramienta interna que permita al equipo de soporte subir un CSV de incidencias y entender inmediatamente:

- El volumen total de registros.
- La cantidad de registros validos e invalidos.
- Los motivos de invalidacion.
- La distribucion por categoria y estado.
- El indice de satisfaccion de los tickets cerrados.

El frontend no procesara ni almacenara el CSV. El procesamiento se delegara al backend existente y la interfaz solo presentara la respuesta agregada.

## 2. Plataforma y ubicacion

- Usar Next.js App Router, React, TypeScript y Tailwind CSS.
- Crear la aplicacion independiente en `uis/backoffice/`.
- Conservar las versiones y convenciones existentes del frontend Next.js del monorepo cuando sean compatibles.
- No añadir librerias de estado, formularios, componentes ni graficos sin necesidad demostrada.
- No crear backend, API proxy, base de datos ni persistencia propia en esta entrega.

## 3. Navegacion y rutas

La aplicacion presentara un shell interno con encabezado, navegacion lateral o superior segun el viewport y una vista principal.

### Rutas previstas

| Ruta | Contenido |
| --- | --- |
| `/` | Pagina inicial del backoffice o redireccion a `/incidents/analyze`. |
| `/incidents/analyze` | Carga del CSV y visualizacion del analisis. |

La ruta `/incidents/analyze` sera accesible desde el menu del backoffice con la etiqueta `Analisis de incidencias`.

La navegacion debe indicar el estado activo, funcionar por teclado y conservar una alternativa comprensible en pantallas estrechas.

## 4. Configuracion de API

La URL base se obtendra de una variable publica de entorno:

```text
NEXT_PUBLIC_API_URL
```

Valor local esperado: `http://127.0.0.1:8000`.

La configuracion debe aplicarse sin construir la URL a partir de datos introducidos por el usuario. El frontend no debe incluir secretos ni credenciales en `NEXT_PUBLIC_*`.

Las rutas consumidas son:

- `POST /api/incidents/analyze`.
- `GET /api/incidents/results/export`.

El backend debe permitir CORS para el origen local del frontend. Si el entorno no expone CORS compatible, la prueba funcional quedara bloqueada y no se debe presentar la pantalla como operativa.

## 5. Contrato de datos recibido

`POST /api/incidents/analyze` devolvera un objeto con este contrato:

| Campo | Tipo | Uso en la interfaz |
| --- | --- | --- |
| `total_records` | entero | Metricas generales |
| `valid_records` | entero | Metricas generales |
| `invalid_records` | entero | Metricas generales |
| `invalid_reasons` | objeto | Desglose de motivos |
| `categories` | objeto | Recuento por categoria |
| `category_percentages` | objeto | Porcentaje por categoria |
| `statuses` | objeto | Recuento por estado |
| `status_percentages` | objeto | Porcentaje por estado |
| `scored_tickets` | entero | Indice de satisfaccion |
| `score_distribution` | objeto | Distribucion 1–5 |
| `average_score` | numero o `null` | Media de satisfaccion |

El frontend no recibira ni debe renderizar emails, nombres de clientes, descripciones, IDs de ticket ni otros valores individuales.

## 6. Componente de carga

La vista mostrara un componente de carga accesible que permita:

- Seleccionar un archivo desde el sistema.
- Arrastrar y soltar un archivo cuando el navegador lo admita.
- Mostrar el nombre y extension del archivo seleccionado.
- Permitir eliminar o reemplazar el fichero antes del envio.
- Mostrar estado pendiente mientras se procesa.
- Deshabilitar la accion de envio mientras una subida este en curso.
- Mostrar errores de seleccion sin enviar la peticion.

El formulario enviara el archivo como `multipart/form-data` con el campo `file`.

### Validacion de interfaz

- Solo se aceptara un archivo por operacion.
- El tipo o extension debe ser `.csv`.
- El archivo no puede estar vacio.
- El nombre y el contenido no se mostraran en mensajes de error salvo el nombre de archivo validado como seguro.
- No se procesaran los datos localmente.

Los errores de API se mostraran mediante un mensaje claro y un estado visual; no se expondran respuestas tecnicas, URLs internas, trazas ni datos sensibles.

## 7. Resumen de resultados

Tras un resultado exitoso, la vista mostrara:

### 7.1 Metricas generales

- Total de registros.
- Registros validos.
- Registros invalidos.

Los cambios entre valores se mostraran sin confundir estados vacios con ceros reales.

### 7.2 Registros invalidos

Si `invalid_records` es mayor que cero, se mostrara un bloque con los motivos:

| Clave del API | Etiqueta visible |
| --- | --- |
| `invalid_ticket_id` | ID de ticket invalido |
| `duplicate_ticket_id` | ID de ticket duplicado |
| `invalid_date` | Fecha invalida |
| `missing_client_company` | Empresa ausente |
| `invalid_category` | Categoria invalida o ausente |
| `invalid_description` | Descripcion invalida |
| `invalid_agent_id` | Agente invalido |
| `invalid_status` | Estado invalido |
| `invalid_email` | Email invalido o ausente |
| `closed_without_score` | Ticket cerrado sin puntuacion |
| `invalid_score` | Puntuacion invalida |

Solo se mostraran los motivos con cantidad mayor que cero. La lista no mostrara registros concretos ni correos.

### 7.3 Categorias

Se mostraran `TECHNICAL`, `BILLING`, `ACCESS`, `HR_QUERY` y `COMPLAINT` con cantidad y porcentaje. La vista debera permitir distinguir cada categoria sin depender solo del color.

Etiquetas visibles propuestas:

- `TECHNICAL`: Tecnico.
- `BILLING`: Facturacion.
- `ACCESS`: Acceso.
- `HR_QUERY`: Consulta de RR. HH.
- `COMPLAINT`: Queja.

### 7.4 Estados

Se mostraran `OPEN`, `CLOSED` y `DISCARDED` con cantidad y porcentaje.

Etiquetas visibles propuestas:

- `OPEN`: Abierto.
- `CLOSED`: Cerrado.
- `DISCARDED`: Descartado.

### 7.5 Satisfaccion

Se mostrara:

- Tickets puntuados respecto a tickets cerrados.
- Media sobre 5, o estado no disponible si no existe.
- Distribucion de puntuaciones 1–5.

Las escalas pueden presentarse como barras, metricas o tabla. No se usara solo color para comunicar el nivel.

## 8. Descarga CSV

La pantalla mostrara un boton `Descargar resultados CSV` despues de un POST exitoso.

Al activarlo:

- Se solicitara `GET /api/incidents/results/export`.
- Se procesara la respuesta como archivo descargable.
- Se usara `results.csv` como nombre de descarga.
- Los errores `404` se mostraran como ausencia de un analisis reciente.
- Los errores de red o servidor se mostraran con un mensaje de reintento.
- El boton quedara deshabilitado durante la descarga.

## 9. Estados de interfaz

La pagina debe presentar estados diferenciados:

- Inactivo: sin archivo ni resultados.
- Archivo seleccionado: nombre visible y opcion de enviar o reemplazar.
- Pendiente de analisis: indicador visible y accion deshabilitada.
- Analisis correcto: resumen completo.
- Analisis sin puntuacion: media no disponible y explicacion breve.
- Sin registros validos: porcentajes no disponibles y todos los recuentos seguros.
- Error de archivo: mensaje local junto al componente de carga.
- Error de API: mensaje global o junto al formulario.
- Descarga pendiente y descarga fallida.

Los cambios asincronos no deben borrar el ultimo resultado exitoso salvo que el usuario elija reemplazarlo o iniciar un nuevo analisis.

## 10. Estructura prevista

```text
uis/backoffice/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx
│   └── incidents/
│       └── analyze/
│           └── page.tsx
├── components/
│   ├── layout/
│   │   └── AppShell.tsx
│   ├── incidents/
│   │   ├── IncidentUploader.tsx
│   │   ├── AnalysisSummary.tsx
│   │   ├── InvalidReasons.tsx
│   │   ├── CategoryBreakdown.tsx
│   │   ├── StatusBreakdown.tsx
│   │   └── SatisfactionIndex.tsx
│   └── ui/
│       └── AsyncState.tsx
├── lib/
│   ├── api-client.ts
│   └── incident-api.ts
├── types/
│   └── incidents.ts
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.es.md
```

Los componentes deben separar presentacion y llamadas HTTP. Los tipos deben reflejar el contrato real de la API, sin usar `any`.

## 11. Diseno visual

La interfaz seguira el sistema visual Nexova descrito en [DESIGN.md](../../uis/website/docs/DESIGN.md):

- Tipografia Inter o alternativa system.
- Primario `#17324D`, acento `#087F78`, superficie `#F5F8FA`, texto principal `#17212B`, texto secundario `#536473` y bordes `#D5DFE6`.
- Errores `#B42318`, fondos de error `#FEF3F2`, exito `#067647` y fondos de exito `#EDFDF5`.
- Ritmo visual de 8 px y tarjetas con radios consistentes.
- Interfaz interna utilitaria y densa, priorizando lectura, comparacion y accion.
- Sin hero comercial, sin marketing, sin ornamentos de landing y sin tarjetas dentro de tarjetas.

El layout sera responsive:

- Escritorio: menu visible, resumen en rejilla, desgloses en paneles legibles.
- Movil: menu colapsable, una columna, controles con objetivo tactil minimo de 44 px y texto sin desbordamientos.

## 12. Accesibilidad

- HTML semantico y etiquetas asociadas.
- Zona de arrastre operable tambien por teclado y boton de seleccion.
- Mensajes asociados al estado de carga mediante texto y atributos ARIA.
- Focus visible con el acento Nexova.
- Contraste accesible para texto, bordes necesarios y estados.
- Errores anunciados sin depender solo del color.
- Iconos acompañados de texto o tooltip.
- Navegacion y acciones operables por teclado.

## 13. Privacidad

- No almacenar el CSV en navegador ni en una API propia.
- No mostrar correos en listado, consola, notificaciones o descarga.
- No imprimir filas individuales ni payloads completos en logs del navegador.
- No enviar el CSV a servicios externos.
- No persistir resultados en `localStorage`, cookies o estado global permanente.
- Los mensajes de error no deben reproducir nombres de archivo sensibles ni valores recibidos si el backend no los confirma seguros.

## 14. Criterios de aceptacion

- Existe `uis/backoffice/` como aplicacion Next.js App Router ejecutable.
- El menu permite navegar a `/incidents/analyze`.
- El selector o zona drag-and-drop acepta un solo CSV y muestra el nombre seleccionado.
- El POST envia `multipart/form-data` con el campo `file`.
- Con el CSV de referencia se muestran exactamente `100/96/4`, las categorias y estados esperados y media `3.84`.
- Los motivos invalidos se muestran solo con cantidades positivas y etiquetas legibles.
- Los porcentajes y valores nulos se representan correctamente.
- El usuario puede descargar `results.csv` con una fila por metrica.
- Los errores muestran mensajes claros y no exponen datos individuales.
- La interfaz funciona en escritorio y movil sin solapamientos.
- El analisis no persiste en almacenamiento de navegador.
- No se incorporan autenticacion, backend propio, IA, base de datos ni integracion externa no solicitada.
