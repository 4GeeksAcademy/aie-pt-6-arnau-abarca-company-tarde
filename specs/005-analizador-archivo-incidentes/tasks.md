# Tareas: Analizador de incidencias

**Identificador:** 005-analizador-archivo-incidentes

**Estado:** Pendiente de implementación y validación.

**Fuentes:** [spec.md](./spec.md), [plan.md](./plan.md) y [CONTEXT.md](./CONTEXT.md). Las tareas se marcarán solo cuando se hayan completado y comprobado.

## Fase 1: Preparación

- [x] 1.1. Confirmar las propuestas pendientes del spec: validación básica de email, reglas de identificación, fecha, estado y duplicados, y tratamiento de repeticiones.
- [x] 1.2. Comprobar la ubicación propuesta. El README de `data/pipelines/` está excluido del acceso de Copilot; se ha autorizado utilizar la guía general como alternativa, sin contrastar sus convenciones específicas.
- [x] 1.3. Crear `data/pipelines/incidents-analysis/` y comprobar que el CSV de referencia permanece en su ubicación original sin modificaciones.
- [x] 1.4. Crear el README del pipeline con propósito, versión de Python utilizada, ejecución, formato de entrada y precauciones de privacidad.
- [x] 1.5. Trasladar el script y el README a `scripts/incidents-analysis/`, comprobar el acceso y actualizar la ruta de ejecución del README. Mantener el CSV en su ubicación original y preservar el estado preparado en Git hasta decidir cómo gestionar el traslado.

## Fase 2: Lectura y validación

- [x] 2.1. Crear `analyze.py` como punto de entrada que acepta una única ruta y rechaza argumentos incorrectos con mensaje genérico y salida distinta de cero.
- [x] 2.2. Leer el CSV con UTF-8, encabezado y separador coma; distinguir las columnas obligatorias de `satisfaction_score`, que puede faltar.
- [x] 2.3. Comprobar con archivos sintéticos la lectura válida y los errores de fichero inaccesible, codificación inválida, CSV malformado y columnas obligatorias ausentes, sin generar resultados parciales.
- [x] 2.4. Normalizar espacios externos y validar `ticket_id`, fecha y duplicados conforme al spec y a las decisiones confirmadas en 1.1.
- [x] 2.5. Validar `client_company`, `category` y `description`; comprobar cada regla con datos sintéticos válidos e inválidos.
- [x] 2.6. Validar `agent_id`, `status` y `customer_email`; comprobar cada regla sin mostrar valores individuales.
- [x] 2.7. Validar que la puntuación sea entera entre 1 y 5 cuando exista y sea obligatoria para `CLOSED`; comprobar valores vacíos, no numéricos y fuera de rango.
- [x] 2.8. Contar una sola vez cada fila inválida y una vez cada motivo incumplido; comprobar una fila sintética con varios errores.
- [x] 2.9. Comprobar que los mensajes de lectura y validación no reproducen rutas, filas, correos ni otros valores de entrada.

## Fase 3: Cálculo y presentación

- [x] 3.1. Calcular los totales de filas, registros válidos e inválidos y motivos de invalidación, incluyendo motivos con cero casos.
- [x] 3.2. Calcular cantidades y porcentajes por categoría y por estado usando solo registros válidos; comprobar el denominador y el redondeo a un decimal.
- [x] 3.3. Calcular el número de tickets cerrados puntuados, la distribución de puntuaciones y la media con dos decimales; comprobar que no intervienen filas inválidas ni otros estados.
- [x] 3.4. Comprobar con datos sintéticos que los porcentajes sin registros válidos y la media sin cerrados puntuados aparecen como no disponibles.
- [x] 3.5. Mostrar el resumen con títulos, separadores y etiquetas claras; comprobar que incluye todos los totales y desgloses requeridos.
- [x] 3.6. Comprobar que las funciones de análisis pueden usarse sin pedir entrada interactiva ni imprimir resultados automáticamente.

## Fase 4: Exportación y privacidad

- [x] 4.1. Preguntar `¿Deseas exportar los resultados a CSV? [s / n]`; comprobar las respuestas `s`, `n`, una opción inválida y la falta de entrada.
- [x] 4.2. Exportar `results.csv` al directorio de trabajo con encabezados `metric,value`, etiquetas fijas y una métrica agregada por fila; dejar vacíos los valores no disponibles.
- [x] 4.3. Solicitar confirmación antes de sobrescribir una salida existente; comprobar tanto la aceptación como la cancelación.
- [x] 4.4. Impedir que la exportación sobrescriba el fichero de entrada y comprobar también rutas equivalentes al mismo archivo.
- [x] 4.5. Comprobar el fallo de escritura con un destino no permitido y verificar que no se anuncia una exportación satisfactoria.
- [x] 4.6. Revisar consola, errores y CSV exportado con datos sintéticos para confirmar que no contienen correos ni otros valores individuales.

## Fase 5: Verificación de aceptación

- [x] 5.1. Ejecutar localmente el script con el CSV de referencia, sin mostrar ni enviar sus registros o correos a herramientas externas.
- [x] 5.2. Comparar los totales observados con los esperados: 100 filas, 96 válidas y 4 inválidas; comprobar los cuatro motivos indicados en el spec.
- [x] 5.3. Comparar los recuentos y porcentajes por categoría y estado con el briefing.
- [x] 5.4. Comparar los 56 tickets cerrados puntuados, la distribución de puntuaciones y la media esperada de 3,84.
- [x] 5.5. Comunicar cualquier diferencia entre los datos observados y el briefing, incluida la mención inicial de 1.000 filas; no se encontraron diferencias en los 100 registros observados ni se alteraron cálculos.
- [x] 5.6. Documentar en el README las verificaciones realmente ejecutadas y sus límites, sin incluir datos sensibles. Revisar el diff y confirmar que no se modificaron los archivos originales.
- [x] 5.7. Comprobar que la ejecución documentada recibe la ruta del CSV y no exige dependencias externas. Esta comprobación se ha trasladado de la fase 1 para realizarla cuando exista el script completo.

## Fuera de alcance

No implementar backend, frontend, integraciones externas, cálculo del SLA ni archivos de tests en esta entrega. No compartir, modificar ni sustituir el CSV original.
