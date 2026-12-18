# Backoffice Nexova

Aplicacion interna para el analisis de incidencias. Permite cargar un CSV, mostrar métricas agregadas y descargar el último resultado desde la API Nexova.

## Requisitos

- Node.js >=22
- npm

## Instalacion y arranque

Desde `uis/backoffice/`:

```bash
npm ci
npm run dev
```

Abrir `http://localhost:3000`.

## Comandos

```bash
npm run lint
npm run build
npm run start
```

La variable `NEXT_PUBLIC_API_URL` debe apuntar a FastAPI local:

```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

El frontend no persiste resultados ni CSV y no debe enviar datos a servicios externos.

## Verificación observada

La integración local fue comprobada con FastAPI en `127.0.0.1:8000` y Next.js en `127.0.0.1:3000`. CORS permitió el origen local del frontend. El CSV de referencia produjo `100/96/4`, media `3.84` y descarga CSV agregada sin correos ni datos individuales.

También se comprobaron archivos vacíos, extensión inválida, ausencia de fichero, encabezado mal formado y descarga posterior al POST. `npm run lint` y `npm run build` finalizaron correctamente. No se verificó despliegue ni autenticación.
