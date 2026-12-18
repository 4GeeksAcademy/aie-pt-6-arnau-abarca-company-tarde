# API de análisis de incidencias

## Estado

Implementados:

- `POST /api/incidents/analyze`: recibe un CSV multipart y devuelve métricas agregadas.
- `GET /api/incidents/results/export`: devuelve el último análisis válido como descarga CSV.

No implementados: autenticación, autorización, persistencia permanente, base de datos, despliegue ni frontend.

## Requisitos

- Python 3.12
- Entorno virtual local

Instala las dependencias desde `services/api/`:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

## Arranque

Desde `services/api/`:

```bash
.venv/bin/python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Comprueba:

- `/` devuelve el estado básico.
- `/docs` muestra la documentación OpenAPI.
- `/api/incidents/analyze` acepta `multipart/form-data` con el campo `file`.
- `/api/incidents/results/export` descarga el último análisis válido.

## Exportación

El POST válido conserva el último resultado solo en memoria. Si no existe ningún análisis válido, la exportación responde `404`.

Reiniciar el servidor elimina el último análisis. El GET genera `results.csv` en memoria con encabezados `metric,value` y no crea una copia permanente en disco.

## Privacidad

El CSV de incidencias puede contener correos sensibles. No se deben registrar, imprimir ni devolver correos, rutas individuales, descripciones ni valores individuales de registros.

Las respuestas JSON y CSV contienen métricas agregadas. Los errores deben usar mensajes descriptivos sin datos de entrada.
