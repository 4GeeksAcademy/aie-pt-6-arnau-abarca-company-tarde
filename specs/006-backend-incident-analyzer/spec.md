# Especificación: API de análisis de incidencias

**Identificador:** 006-backend-incident-analyzer

**Estado:** Implementado; verificación con Postman confirmada por el usuario el 2026-12-18. Los escenarios concretos de esa comprobación no se detallaron en esta sesión.

**Fuentes:** [Especificación del analizador](../005-analizador-archivo-incidentes/spec.md), [plan funcional](../005-analizador-archivo-incidentes/plan.md) y lógica existente en [analyze.py](../../scripts/incidents-analysis/analyze.py).

## 1. Objetivo y alcance

Exponer mediante HTTP la lógica ya desarrollada para analizar archivos CSV de incidencias de Nexova. La API recibirá el fichero, reutilizará las reglas de validación y métricas existentes y devolverá un resumen agregado sin exponer correos ni valores individuales.

Esta entrega incluye únicamente el backend. No incluye frontend, autenticación, base de datos, persistencia permanente, integración con herramientas externas ni cálculo del SLA.

## 2. Plataforma y ubicación

Se utilizará FastAPI dentro de `services/api/`. La aplicación debe mantener el analizador separado de las rutas HTTP para permitir reutilización y evitar duplicar reglas.

```text
services/api/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── routes/
│   │   └── incidents.py
│   ├── services/
│   │   └── incident_analysis.py
│   └── schemas/
│       └── incidents.py
└── README.es.md
```

- `main.py`: crea la aplicación FastAPI y registra los routers.
- `routes/incidents.py`: declara las rutas, métodos HTTP y parámetros multipart.
- `schemas/incidents.py`: define los esquemas Pydantic de respuestas y errores.
- `services/incident_analysis.py`: reutiliza la lógica de validación y cálculo de 005.
- `README.es.md`: documenta instalación, arranque y pruebas básicas.

## 3. Contrato de la API

### 3.1 POST /api/incidents/analyze

Recibe un único fichero CSV mediante `multipart/form-data`.

| Campo  | Tipo              | Obligatorio |
| ------ | ----------------- | ----------- |
| `file` | Archivo multipart | Sí          |

El fichero debe cumplir:

- Contener encabezado y estar codificado en UTF-8.
- Tener separador coma.
- Incluir `ticket_id`, `date`, `client_company`, `category`, `description`, `agent_id`, `status` y `customer_email`.
- Permitir que `satisfaction_score` no exista o esté vacío.
- Aplicar las validaciones y reglas de métricas descritas en la especificación 005.

Respuesta exitosa: JSON con totales, motivos de invalidación, recuentos y porcentajes por categoría y estado, puntuaciones cerradas y media.

```json
{
  "total_records": 100,
  "valid_records": 96,
  "invalid_records": 4,
  "invalid_reasons": {},
  "categories": {},
  "category_percentages": {},
  "statuses": {},
  "status_percentages": {},
  "scored_tickets": 56,
  "score_distribution": {},
  "average_score": 3.84
}
```

Los nombres exactos y tipos de cada campo se fijarán en `schemas/incidents.py`. La respuesta no debe incluir correos ni datos individuales de registros.

### 3.2 GET /api/incidents/results/export

Devuelve el último análisis válido aceptado por POST como descarga CSV.

- Tipo de contenido: `text/csv`.
- Nombre sugerido de descarga: `results.csv`.
- Encabezados: `metric,value`.
- Una fila por métrica agregada.
- Sin correos ni valores individuales.
- No debe exportar el fichero de entrada original.

## 4. Respuestas de error

| Situación                                    | Respuesta HTTP                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Falta el archivo                             | `400 Bad Request`                                                         |
| Archivo vacío                                | `400 Bad Request`                                                         |
| Contenido no CSV o formato incorrecto        | `400 Bad Request`                                                         |
| Codificación UTF-8 inválida                  | `400 Bad Request`                                                         |
| Encabezado o columnas obligatorias ausentes  | `400 Bad Request` o `422 Unprocessable Entity`, según validación definida |
| CSV malformado o filas incorrectas           | `400 Bad Request`                                                         |
| No existe un análisis previo para exportar   | `404 Not Found`                                                           |
| Fallo interno de procesamiento o exportación | `500 Internal Server Error`                                               |

Las respuestas de error tendrán un mensaje JSON descriptivo y seguro. No mostrarán rutas internas, contenido de filas, correos ni valores individuales.

## 5. Responsabilidad de los archivos

- `main.py` configura la aplicación y registra el router de incidencias.
- `routes/incidents.py` declara los dos endpoints y convierte excepciones de dominio en respuestas HTTP.
- `schemas/incidents.py` tipa las respuestas y los errores JSON.
- `services/incident_analysis.py` recibe el contenido CSV, reutiliza la lógica 005 y devuelve métricas sin persistencia externa.
- `README.es.md` explica arranque, formato multipart y alcance de las pruebas.

La lógica de validación y cálculo no debe duplicarse en el router. Los routers no deben leer ni escribir archivos sensibles directamente si la lógica de servicio puede hacerlo de forma controlada.

## 6. Almacenamiento del último análisis

El último análisis válido se conservará en memoria mientras el proceso FastAPI esté ejecutándose.

- No habrá base de datos ni persistencia permanente.
- Reiniciar el servidor eliminará el último análisis disponible.
- Solo se sustituirá al completar correctamente otro análisis válido.
- Un análisis fallido no deberá borrar el análisis anterior.
- `/export` comprobará primero si existe un resultado disponible y responderá `404` si no existe.

## 7. Privacidad

- No registrar ni devolver correos individuales.
- No registrar filas completas ni valores libres.
- No incluir contenido sensible en mensajes de error, logs ni documentación de ejemplos.
- No procesar mediante herramientas de IA externas.
- Los ejemplos de Postman pueden usar datos sintéticos.

## 8. Pruebas con Postman

Crear una colección llamada `Nexova Incidents API`.

### Caso positivo

1. Crear una petición `POST` hacia `http://localhost:8000/api/incidents/analyze`.
2. Seleccionar body, `form-data` y el campo `file` con tipo `File`.
3. Subir el CSV de referencia o uno sintético.
4. Verificar HTTP `200`.
5. Comprobar `100/96/4` con el archivo de referencia.
6. Comprobar categorías, estados, distribución y media.
7. Confirmar que la respuesta no contiene correos ni valores individuales.

### Casos negativos

1. Enviar POST sin campo `file` y verificar el mensaje HTTP apropiado.
2. Enviar un archivo vacío.
3. Enviar una extensión o contenido no CSV.
4. Enviar un CSV sin columnas obligatorias.
5. Ejecutar GET export antes de cualquier análisis válido y verificar `404`.
6. Ejecutar GET export después de POST válido y descargar `results.csv`.

Postman no debe recibir ni almacenar capturas con correos reales del CSV de referencia.

## 9. Criterios de aceptación

- Existe una aplicación FastAPI ejecutable en `services/api/`.
- POST acepta CSV multipart y devuelve las mismas métricas que el script 005.
- GET export devuelve el último análisis en formato CSV descargable.
- Los casos positivos y negativos tienen códigos HTTP y mensajes descriptivos seguros.
- Ninguna respuesta, log o exportación contiene correos individuales.
- `/docs` permite explorar ambos endpoints antes de implementar el frontend.
- Postman permite probar análisis, exportación y errores sin persistencia externa.
