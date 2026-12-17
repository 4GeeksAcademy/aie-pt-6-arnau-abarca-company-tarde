# Tareas: Backoffice de análisis de incidencias

**Identificador:** 007-backoffice-incident-analyzer

**Estado:** Pendiente de implementación y validación.

**Fuentes:** [spec.md](./spec.md) y [plan.md](./plan.md).

## Fase 1: Crear la base Next.js

- [ ] 1.1. Crear `uis/backoffice/` como proyecto Next.js App Router independiente.
- [ ] 1.2. Configurar React, TypeScript y Tailwind con versiones compatibles del monorepo.
- [ ] 1.3. Crear scripts `dev`, `build`, `start` y `lint` en `package.json`.
- [ ] 1.4. Crear `app/layout.tsx`, `app/page.tsx` y `app/globals.css`.
- [ ] 1.5. Comprobar que la aplicación arranca y responde en su puerto local.
- [ ] 1.6. Ejecutar lint y build base sin identificar errores ni advertencias bloqueantes.

## Fase 2: Diseño base y navegación

- [ ] 2.1. Crear `components/layout/AppShell.tsx` con cabecera y navegación interna.
- [ ] 2.2. Añadir el enlace `Analisis de incidencias` a `/incidents/analyze`.
- [ ] 2.3. Marcar visualmente la ruta activa y conservar el estado en móvil y escritorio.
- [ ] 2.4. Definir tokens Nexova para colores, tipografía, bordes y superficies.
- [ ] 2.5. Aplicar espaciado de 8 px y layout responsive sin hero comercial.
- [ ] 2.6. Comprobar navegación por teclado y estado de foco visible.

## Fase 3: Tipos y cliente HTTP

- [ ] 3.1. Crear `types/incidents.ts` con el contrato recibido por POST.
- [ ] 3.2. Declarar tipos para totales, motivos, categorías, estados, satisfacción y errores.
- [ ] 3.3. Crear `lib/api-client.ts` con `NEXT_PUBLIC_API_URL` y manejo de red/HTTP.
- [ ] 3.4. Crear `lib/incident-api.ts` para POST multipart con campo `file`.
- [ ] 3.5. Añadir en `incident-api.ts` la descarga del GET export como archivo.
- [ ] 3.6. Comprobar que no se usa `any` ni se registran payloads sensibles.

## Fase 4: Componente de carga

- [ ] 4.1. Crear `IncidentUploader.tsx` con selector de un solo CSV.
- [ ] 4.2. Añadir soporte opcional de drag-and-drop con alternativa de teclado.
- [ ] 4.3. Mostrar nombre y extension del archivo seleccionado.
- [ ] 4.4. Permitir reemplazar o quitar el fichero antes del envio.
- [ ] 4.5. Rechazar múltiples archivos, tipo distinto de CSV y archivo vacío.
- [ ] 4.6. Deshabilitar enviar mientras la peticion POST esté pendiente.
- [ ] 4.7. Mostrar errores locales sin exponer rutas, trazas ni datos individuales.

## Fase 5: Resumen de resultados

- [ ] 5.1. Crear `/incidents/analyze/page.tsx` y gestionar estado local de carga y resultados.
- [ ] 5.2. Crear `AnalysisSummary.tsx` con totales, validos e invalidos.
- [ ] 5.3. Crear `InvalidReasons.tsx` con etiquetas positivas y sin datos individuales.
- [ ] 5.4. Crear `CategoryBreakdown.tsx` con cantidad y porcentaje por categoria.
- [ ] 5.5. Crear `StatusBreakdown.tsx` con cantidad y porcentaje por estado.
- [ ] 5.6. Crear `SatisfactionIndex.tsx` con media, tickets puntuados y distribución 1–5.
- [ ] 5.7. Representar porcentajes vacios y media nula como no disponibles.

## Fase 6: Descarga CSV

- [ ] 6.1. Mostrar el boton `Descargar resultados CSV` solo tras un POST exitoso.
- [ ] 6.2. Solicitar `GET /api/incidents/results/export` desde el cliente.
- [ ] 6.3. Descargar el resultado como `results.csv`.
- [ ] 6.4. Deshabilitar el boton durante la descarga.
- [ ] 6.5. Mostrar mensaje seguro ante `404` de analisis ausente.
- [ ] 6.6. Mostrar mensaje seguro ante error de red o servidor.
- [ ] 6.7. Comprobar que el archivo descargado no contiene correos ni valores individuales.

## Fase 7: Estados, accesibilidad y responsive

- [ ] 7.1. Implementar estados inactivo, seleccionado, pendiente, correcto y error.
- [ ] 7.2. Añadir mensajes asociados a controles con atributos ARIA adecuados.
- [ ] 7.3. Comprobar foco visible, teclado y labels del cargador.
- [ ] 7.4. Revisar contraste de texto, bordes, estados y errores.
- [ ] 7.5. Diferenciar estados con texto e iconos además de color.
- [ ] 7.6. Comprobar layout movil sin desbordamientos ni solapamientos.
- [ ] 7.7. Comprobar layout escritorio con resúmenes y desgloses legibles.

## Fase 8: Integracion y verificacion

- [ ] 8.1. Confirmar CORS y conectividad entre Next.js y FastAPI.
- [ ] 8.2. Configurar `.env.local` con `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` localmente.
- [ ] 8.3. Comprobar POST con el CSV autorizado y mostrar `100/96/4` y media `3.84`.
- [ ] 8.4. Comprobar categorias, estados, motivos y distribución satisfactoria.
- [ ] 8.5. Comprobar archivo vacío, extension invalida, sin archivo y error de API.
- [ ] 8.6. Comprobar descarga CSV y ausencia de datos individuales.
- [ ] 8.7. Ejecutar lint y build desde `uis/backoffice/` y documentar el resultado.
- [ ] 8.8. Ejecutar `git diff --check` y revisar el alcance final sin secretos ni datos sensibles.

## Fuera de alcance

No implementar autenticacion, backend propio, API Routes de Next.js, persistencia, base de datos, IA, integracion externa, telemetria, CI/CD ni despliegue.
