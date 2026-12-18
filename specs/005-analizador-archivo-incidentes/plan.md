# Plan de implementación: Analizador de incidencias

**Identificador:** 005-analizador-archivo-incidentes

**Estado:** Propuesta; no acredita implementación ni validaciones ejecutadas.

**Fuentes:** [spec.md](./spec.md) y [CONTEXT.md](./CONTEXT.md). El CSV de referencia se encuentra en esta misma carpeta y contiene datos sensibles.

## 1. Objetivo y alcance

Implementar primero una utilidad de consola local para analizar incidencias, con lógica organizada de forma que pueda reutilizarse en una futura API. El backend y el frontend quedan fuera de esta entrega, al igual que las integraciones externas y el cálculo de cumplimiento del SLA.

Se propone utilizar Python y su biblioteca estándar para leer y generar CSV, sin dependencias adicionales. El código y su README se han trasladado a `scripts/incidents-analysis/` porque Copilot no podía acceder a la carpeta original. El CSV de referencia conserva su ubicación actual.

## 2. Archivos y ubicaciones previstos

Las rutas son relativas a la raíz del repositorio y describen trabajo futuro, salvo los documentos y el CSV ya existentes.

| Ruta                                                           | Función                                                                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `scripts/incidents-analysis/analyze.py`                        | Punto de entrada y ubicación prevista de las funciones de lectura, validación, cálculo, presentación y exportación. |
| `scripts/incidents-analysis/README.es.md`                      | Documentación de ejecución y privacidad.                                                                            |
| `specs/005-analizador-archivo-incidentes/spec.md`              | Especificación funcional existente.                                                                                 |
| `specs/005-analizador-archivo-incidentes/CONTEXT.md`           | Briefing existente.                                                                                                 |
| `specs/005-analizador-archivo-incidentes/incidents-nexova.csv` | Archivo de referencia existente; no modificar ni compartir.                                                         |
| `specs/005-analizador-archivo-incidentes/plan.md`              | Este plan.                                                                                                          |
| `results.csv`                                                  | Salida opcional en el directorio de trabajo desde el que se ejecute el script; no es código fuente.                 |

No se prevén archivos de tests ni archivos de dependencias para esta entrega. Las comprobaciones con datos sintéticos serán locales y no modificarán los datos originales.

## 3. Fases de implementación

### Fase 1: Preparación

1. Crear la carpeta del pipeline y su README.
2. Documentar la versión de Python utilizada, las instrucciones de ejecución, el formato del CSV y las precauciones de privacidad.
3. Mantener el archivo de referencia en su ubicación actual y utilizar su ruta como argumento, sin copiarlo ni modificarlo.

### Fase 2: Lectura y validación

1. Crear el punto de entrada `analyze.py` para recibir una única ruta de CSV.
2. Leer el archivo como UTF-8, con encabezado y separador coma; comprobar las columnas obligatorias.
3. Normalizar espacios externos y aplicar todas las reglas de validación descritas en la sección 3 del spec, incluida la puntuación condicional para tickets cerrados.
4. Contar cada fila inválida una vez y cada motivo incumplido por separado. Evitar mostrar valores individuales durante la validación.
5. Manejar argumentos incorrectos, errores de lectura, codificación, estructura y contenido CSV con mensajes genéricos y un código de salida distinto de cero.

### Fase 3: Cálculo y presentación

1. Calcular únicamente sobre registros válidos los recuentos por categoría y estado, sus porcentajes, la distribución de satisfacción y la media de tickets cerrados puntuados.
2. Aplicar los criterios de redondeo del spec y representar como no disponibles los porcentajes o la media cuando no exista denominador.
3. Mostrar totales, motivos de invalidez y métricas en consola, con etiquetas claras y alineación legible.
4. Mantener las funciones de análisis separadas de la entrada interactiva y de la presentación para facilitar su futura reutilización.

### Fase 4: Exportación y privacidad

1. Preguntar `¿Deseas exportar los resultados a CSV? [s / n]` y gestionar las respuestas según el spec.
2. Con `s`, escribir `results.csv` en el directorio de trabajo, con encabezados `metric,value` y una métrica agregada por fila.
3. Solicitar confirmación antes de sobrescribir una salida existente y evitar siempre sobrescribir el fichero de entrada.
4. No incluir correos ni otros valores individuales en consola, errores, registros o exportaciones. Comunicar los fallos de exportación sin reproducir rutas ni datos de entrada.

## 4. Verificación prevista

1. Ejecutar localmente el script con el CSV de referencia, sin enviar sus registros a herramientas externas. Comparar los agregados con el spec: 100 filas, 96 válidas, 4 inválidas, los desgloses por categoría y estado, los cuatro motivos indicados y la distribución y media de satisfacción de 3,84.
2. Comprobar con datos sintéticos: múltiples errores por fila, puntuación no numérica o fuera de rango, CSV vacío, ausencia de puntuaciones y errores de lectura o estructura.
3. Comprobar las opciones de exportación, respuestas inválidas, confirmación de sobrescritura y protección del fichero de entrada.
4. Revisar que consola, errores y CSV exportado no contengan correos ni otros valores individuales. Documentar únicamente resultados observados.

La referencia al principio del briefing menciona 1.000 filas, mientras que sus resultados esperados describen 100. El CSV real y sus agregados aún no se han verificado; cualquier discrepancia deberá comunicarse sin adaptar los resultados calculados para forzar su coincidencia.

## 5. Restricciones y decisiones pendientes

- Se ha confirmado la regla de email explícita en el briefing: presencia de `@`.
- Se han confirmado las reglas de identificación, fecha, estado y duplicados y el tratamiento de repeticiones definidos en el spec.
- El código y el README están en `scripts/incidents-analysis/` y son accesibles a Copilot. El script en su ubicación original permanece preparado en Git; preservar ese estado hasta que se decida cómo gestionar el traslado en el índice.
- No se ha inspeccionado el contenido del CSV ni se han ejecutado pruebas como parte de este plan.
