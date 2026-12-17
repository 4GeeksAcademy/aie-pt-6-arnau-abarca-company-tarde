# Backoffice Nexova

Aplicacion interna base para el analisis de incidencias. Esta fase solo incluye el esqueleto Next.js; la carga CSV y los resultados se implementaran despues.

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

La variable `NEXT_PUBLIC_API_URL` se configurara en una fase posterior.
