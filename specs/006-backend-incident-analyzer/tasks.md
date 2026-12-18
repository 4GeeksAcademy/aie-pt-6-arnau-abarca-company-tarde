# Tareas: API de análisis de incidencias

**Identificador:** 006-backend-incident-analyzer

**Estado:** Implementación y comprobación con Postman confirmadas. El usuario confirmó Postman el 2026-12-18 sin detallar sus escenarios en esta sesión.

**Fuentes:** [spec.md](./spec.md) y [plan.md](./plan.md).

## Fase 1: Preparación del servicio

- [x] 1.1. Crear `services/api/` y el paquete Python `app/` con su estructura mínima.
- [x] 1.2. Confirmar la versión de Python compatible con FastAPI y el entorno del proyecto.
- [x] 1.3. Crear `requirements.txt` con FastAPI, servidor ASGI y soporte multipart únicamente.
- [x] 1.4. Crear `services/api/README.es.md` con requisitos, arranque y privacidad.
- [x] 1.5. Comprobar que el servicio mínimo arranca y que `/docs` responde.

## Fase 2: Contratos y esquemas

- [x] 2.1. Crear `app/schemas/incidents.py` con tipos para totales, motivos y métricas.
- [x] 2.2. Definir tipos para categorías, estados, distribución de puntuaciones y media.
- [x] 2.3. Definir el esquema seguro de respuestas de error.
- [x] 2.4. Comprobar en `/docs` que aparecen los modelos de respuesta y error.

## Fase 3: Reutilización de la lógica 005

- [x] 3.1. Revisar las funciones públicas de `scripts/incidents-analysis/analyze.py` antes de adaptar su lógica.
- [x] 3.2. Crear `app/services/incident_analysis.py` sin dependencias HTTP.
- [x] 3.3. Reutilizar las reglas de validación y los cálculos exactos de la entrega 005.
- [x] 3.4. Comprobar con datos sintéticos que la lógica de servicio devuelve los mismos agregados esperados.
- [x] 3.5. Comprobar que el servicio no imprime ni devuelve correos ni valores individuales.

## Fase 4: Endpoint de análisis

- [x] 4.1. Crear `app/routes/incidents.py` con el router de incidencias.
- [x] 4.2. Registrar el router desde `app/main.py`.
- [x] 4.3. Implementar `POST /api/incidents/analyze` con multipart y el campo `file`.
- [x] 4.4. Validar fichero ausente, vacío, extensión o formato, codificación y encabezado.
- [x] 4.5. Conectar el endpoint con el servicio de análisis y el esquema JSON.
- [x] 4.6. Guardar en memoria solo el último análisis válido.
- [x] 4.7. Comprobar con el CSV de referencia las métricas `100/96/4` y el resultado exacto de satisfacción.

## Fase 5: Endpoint de exportación

- [x] 5.1. Implementar `GET /api/incidents/results/export`.
- [x] 5.2. Generar el CSV de descarga en memoria con encabezados `metric,value`.
- [x] 5.3. Incluir una fila por métrica y dejar vacíos los valores no disponibles.
- [x] 5.4. Configurar `text/csv` y `Content-Disposition` con `results.csv`.
- [x] 5.5. Comprobar `404` antes de existir un análisis válido.
- [x] 5.6. Comprobar después de POST una descarga agregada sin correos ni datos individuales.

## Fase 6: Manejo de errores y privacidad

- [x] 6.1. Mapear archivo ausente, vacío o inválido a respuestas HTTP descriptivas.
- [x] 6.2. Mapear encabezados incorrectos y CSV malformado a `400` o `422` según corresponda.
- [x] 6.3. Mapear fallo interno de análisis o exportación a `500` sin detalles sensibles.
- [x] 6.4. Comprobar que un análisis fallido no reemplaza el último análisis válido.
- [x] 6.5. Revisar JSON, logs y descarga para confirmar que no contienen correos ni valores individuales.

## Fase 7: Documentación y arranque

- [x] 7.1. Documentar instalación y arranque desde `services/api/`.
- [x] 7.2. Documentar las rutas, `/docs`, multipart y formato de exportación.
- [x] 7.3. Documentar almacenamiento en memoria y pérdida del resultado al reiniciar.
- [x] 7.4. Comprobar que el README no describe autenticación, persistencia o despliegue no implementados.

## Fase 8: Verificación con Postman

- [x] 8.1. Crear una colección `Nexova Incidents API`.
- [x] 8.2. Configurar POST multipart con el campo `file` como tipo `File`.
- [x] 8.3. Verificar POST positivo con datos sintéticos o el CSV autorizado de referencia.
- [x] 8.4. Verificar categorías, estados, porcentajes, distribución y media.
- [x] 8.5. Verificar respuestas negativas de fichero ausente, vacío e inválido.
- [x] 8.6. Verificar `404` de exportación antes del primer análisis válido.
- [x] 8.7. Verificar descarga CSV después de un POST válido.
- [x] 8.8. Documentar resultados observados sin adjuntar datos sensibles.

## Fuera de alcance

No implementar frontend, autenticación, autorización, persistencia permanente, Redis, base de datos, colas, despliegue, IA, integraciones externas ni cálculo de SLA.
