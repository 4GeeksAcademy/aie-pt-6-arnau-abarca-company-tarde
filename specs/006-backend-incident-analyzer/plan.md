# Plan de implementación: API de análisis de incidencias

**Identificador:** 006-backend-incident-analyzer

**Estado:** Plan original; la API está implementada. El usuario confirmó una comprobación con Postman el 2026-12-18, sin detallar sus escenarios en esta sesión.

**Fuentes:** [spec.md](./spec.md), [especificación 005](../005-analizador-archivo-incidentes/spec.md) y [analizador local](../../scripts/incidents-analysis/analyze.py).

## 1. Objetivo y alcance

Implementar un backend FastAPI que exponga el analizador de incidencias existente mediante dos endpoints. La API analizará CSV recibidos por multipart, devolverá métricas agregadas en JSON y exportará el último análisis válido como CSV.

No se implementarán frontend, autenticación, persistencia permanente, trabajadores, base de datos, integración con herramientas externas ni despliegue.

## 2. Archivos y ubicaciones previstos

Las rutas son relativas a la raíz del repositorio y describen trabajo futuro.

| Ruta                                             | Función                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `services/api/app/__init__.py`                   | Marcar el paquete Python de la aplicación.                                           |
| `services/api/app/main.py`                       | Crear la aplicación FastAPI y registrar el router de incidencias.                    |
| `services/api/app/routes/incidents.py`           | Declarar POST de análisis y GET de exportación.                                      |
| `services/api/app/services/incident_analysis.py` | Adaptar o reutilizar lectura, validación y cálculo sin lógica HTTP.                  |
| `services/api/app/schemas/incidents.py`          | Definir tipos Pydantic de respuestas, métricas y errores.                            |
| `services/api/README.es.md`                      | Documentar instalación, arranque, rutas y pruebas.                                   |
| `services/api/requirements.txt`                  | Declarar únicamente las dependencias necesarias para FastAPI, multipart y ejecución. |
| `specs/006-backend-incident-analyzer/spec.md`    | Contrato funcional de referencia.                                                    |
| `specs/006-backend-incident-analyzer/plan.md`    | Este plan.                                                                           |

No se crearán archivos de tests ni una colección versionada de Postman salvo que el plan o el alcance futuro lo soliciten. Las verificaciones con Postman serán manuales y deberán documentarse sin datos sensibles.

## 3. Fases de implementación

### Fase 1: Preparación del servicio

1. Crear `services/api/` y el paquete `app/` con su estructura mínima.
2. Confirmar una versión de Python compatible con FastAPI y las dependencias disponibles.
3. Crear `requirements.txt` con FastAPI, servidor ASGI y soporte multipart; no añadir bases de datos, clientes externos ni librerías de IA.
4. Crear `README.es.md` con instalación local, comando de arranque, URL base y advertencias de privacidad.
5. Mantener fuera de la API el CSV de referencia y sus correos; usarlo solo localmente durante verificaciones autorizadas.

**Salida prevista:** servicio FastAPI sin endpoints aún implementados, o con una aplicación mínima ejecutable.

### Fase 2: Contratos y esquemas

1. Crear los tipos Pydantic en `schemas/incidents.py` para totales, motivos, categorías, estados, puntuación y media.
2. Definir el formato de respuestas de error, incluyendo mensaje descriptivo y sin datos individuales.
3. Fijar tipos exactos para decimales, porcentajes, distribuciones y valores ausentes antes de implementar el router.
4. Documentar el contrato esperado en `/docs` mediante tipos, descripciones y respuestas HTTP declaradas.

**Salida prevista:** contrato JSON tipado y visible en OpenAPI, sin procesamiento todavía.

### Fase 3: Reutilización de la lógica 005

1. Revisar las funciones públicas de `scripts/incidents-analysis/analyze.py` y separar, si es necesario, lectura, validación, cálculo y presentación.
2. Crear `services/incident_analysis.py` como adaptador que reciba datos CSV textuales y devuelva el mismo `Analysis` de métricas.
3. Mantener la validación y los cálculos idénticos a 005: reglas, categorías, estados, redondeo, motivos y media.
4. Reutilizar una única implementación para evitar diferencias entre consola y API.
5. No registrar ni devolver nombres de empresa, descripciones, IDs de ticket, agentes ni correos.

**Salida prevista:** servicio Python verificable independientemente de FastAPI y sin efectos de consola.

### Fase 4: Endpoint de análisis

1. Crear `routes/incidents.py` y registrar el router desde `main.py`.
2. Implementar `POST /api/incidents/analyze` con multipart y el campo obligatorio `file`.
3. Validar que exista el fichero, no esté vacío y tenga tipo o extensión CSV compatible.
4. Leerlo como UTF-8 y convertir errores de codificación, encabezado o formato en respuestas HTTP descritas en el spec.
5. Ejecutar el servicio 005 y devolver JSON con el contrato Pydantic definido.
6. Guardar únicamente el último análisis válido en memoria, sustituyéndolo solo después de un procesamiento correcto.
7. No persistir el fichero recibido ni las filas procesadas.

**Salida prevista:** POST ejecutable con respuesta de éxito y errores seguros.

### Fase 5: Endpoint de exportación

1. Implementar `GET /api/incidents/results/export`.
2. Generar una descarga CSV en memoria, sin crear un archivo permanente ni reutilizar `results.csv` del script 005.
3. Usar encabezados `metric,value`, una fila por métrica y valores vacíos para datos no disponibles.
4. Responder `404` si no existe un último análisis válido.
5. Devolver `text/csv` y `Content-Disposition` con descarga `results.csv`.
6. Mantener fuera del CSV correos y valores individuales.

**Salida prevista:** GET descargable desde Postman con el último análisis válido.

### Fase 6: Manejo de errores y privacidad

1. Convertir cada error previsto en códigos HTTP seguros: `400`, `404`, `422` cuando corresponda y `500` para fallos internos.
2. Usar mensajes JSON descriptivos sin rutas, filas, correos ni datos individuales.
3. No registrar el contenido recibido ni imprimir resúmenes por fila.
4. Validar que los fallos de un POST no sustituyen ni borran el último análisis correcto.
5. Definir límites de tamaño o procesamiento solo si el entorno confirma una necesidad concreta; no inventar requisitos no definidos.

**Salida prevista:** comportamiento HTTP predecible y privado.

### Fase 7: Arranque y documentación

1. Documentar la instalación y ejecución desde `services/api/`.
2. Confirmar la URL local acordada, inicialmente `http://localhost:8000`.
3. Verificar que `/docs` muestra ambos endpoints, el campo multipart y las respuestas documentadas.
4. Añadir al README los límites de almacenamiento en memoria y reinicio del servidor.
5. No documentar como disponible autenticación, persistencia o despliegue que no existan.

**Salida prevista:** API reproducible localmente y documentación coherente con el spec.

### Fase 8: Verificación con Postman

1. Crear una colección `Nexova Incidents API`.
2. Configurar POST multipart con el campo `file` como tipo `File`.
3. Usar datos sintéticos para casos negativos y, si está autorizado, el CSV de referencia solo para el caso positivo agregado.
4. Verificar POST positivo: HTTP `200`, totales `100/96/4`, categorías, estados y distribución esperada.
5. Verificar que la respuesta JSON no contiene correos ni campos individuales.
6. Verificar antes del primer POST exportación con `404`.
7. Verificar después de POST exportación con CSV descargable y una métrica por fila.
8. Verificar errores: sin fichero, fichero vacío, formato incorrecto, columnas ausentes y CSV malformado.
9. Documentar resultados observados sin adjuntar capturas ni datos sensibles del CSV real.

**Salida prevista:** evidencia funcional suficiente para aprobar el backend antes de construir el frontend.

## 4. Dependencias previstas

La implementación inicial no debe incorporar dependencias no justificadas por FastAPI. Como mínimo se deberá confirmar la necesidad de:

- FastAPI.
- Servidor ASGI compatible.
- Librería de recepción multipart.
- Pydantic, normalmente incluido o soportado por FastAPI.

Pandas no es necesario si se mantiene el patrón actual de lectura CSV nativa. No se añadirán clientes HTTP externos, bases de datos ni paquetes de IA.

## 5. Validación y criterios de salida

- Ejecutar la API localmente y comprobar `/docs`.
- Ejecutar el POST positivo con el CSV de referencia y comparar los agregados exactos del 005.
- Ejecutar los casos negativos y confirmar códigos HTTP seguros.
- Ejecutar el GET export antes y después de análisis válido.
- Comparar el CSV descargado con las métricas esperadas y sin correos.
- Ejecutar sintaxis, comprobaciones de formato y lint disponibles en `services/api/` sin inventar comandos globales.
- Ejecutar `git diff --check` y revisar el diff completo.
- No marcar aprobados escenarios que no hayan sido observados en ejecución o Postman.

## 6. Fuera de alcance

No se implementarán frontend, autenticación, autorización, persistencia permanente, Redis, base de datos, colas, observabilidad externa, despliegue, IA, integración con HubSpot/Zendesk/ATS ni cálculo de SLA.
