# Especificación: Analizador de incidencias de Nexova

**Identificador:** 005-analizador-archivo-incidentes

**Estado:** Propuesta funcional, pendiente de implementación y validación

**Fuente:** [CONTEXT.md](./CONTEXT.md)

## 1. Objetivo y alcance

Crear una utilidad local que lea un CSV de incidencias, identifique registros inválidos y presente métricas agregadas para el equipo de soporte. Opcionalmente, permitirá exportar los resultados a CSV. El procesamiento se realizará localmente, sin enviar datos a servicios externos.

La entrega comprende el script de consola. Un backend y un frontend para mostrar los resultados son una posible fase posterior, fuera del alcance de esta especificación. Tampoco se incluyen modificación del fichero original ni cálculo de tiempos de resolución o cumplimiento del SLA.

## 2. Ejecución y entrada

- El script principal recibirá la ruta del fichero como argumento: `python analyze.py incidents-COMPANY.csv`.
- Leerá un CSV con codificación UTF-8, separador coma y encabezado.
- Las columnas `ticket_id`, `date`, `client_company`, `category`, `description`, `agent_id`, `status` y `customer_email` son obligatorias. La columna `satisfaction_score` es opcional; si no existe, se tratará como vacía.
- Se podrán usar las herramientas nativas de Python o pandas. La ubicación definitiva del script y las dependencias se concretarán antes de implementarlo.

## 3. Validación de registros

Antes de validar se eliminarán los espacios al principio y al final de cada campo. Se consideran inválidos los registros que incumplan alguna de las siguientes reglas:

| Campo                | Regla                                                                          |
| -------------------- | ------------------------------------------------------------------------------ |
| `ticket_id`          | Obligatorio, único y con formato `NXV-` seguido de seis dígitos.               |
| `date`               | Obligatoria y correspondiente a una fecha válida en formato `YYYY-MM-DD`.      |
| `client_company`     | Obligatorio y no vacío.                                                        |
| `category`           | Una de `TECHNICAL`, `BILLING`, `ACCESS`, `HR_QUERY` o `COMPLAINT`.             |
| `description`        | Al menos cinco caracteres.                                                     |
| `agent_id`           | Formato `AGT-` seguido de dos dígitos.                                         |
| `status`             | Uno de `OPEN`, `CLOSED` o `DISCARDED`.                                         |
| `customer_email`     | Obligatorio y debe contener `@`, conforme a la regla explícita del briefing.   |
| `satisfaction_score` | Obligatorio para `CLOSED`; cuando tenga valor, debe ser un entero entre 1 y 5. |

La validación de identificación, fecha, estado y duplicados concreta la estructura requerida del briefing, aunque estos casos no aparecen en su tabla de registros inválidos. Para duplicados, se considera inválida cada aparición posterior a la primera.

Un registro con varios problemas se contará **una sola vez** como inválido, pero una vez en cada regla incumplida. Por tanto, la suma de motivos puede superar el total de registros inválidos.

## 4. Métricas

El resumen incluirá:

- Total de filas, registros válidos y registros inválidos.
- Número de registros afectados por cada regla de invalidación, incluidas las que tengan valor cero.
- Cantidad y porcentaje de registros válidos por categoría y por estado.
- Número de tickets cerrados con puntuación, distribución de puntuaciones del 1 al 5 y puntuación media.

Los porcentajes usarán como denominador el total de registros válidos y se mostrarán con un decimal. La media usará exclusivamente tickets `CLOSED` válidos con puntuación y se mostrará con dos decimales. Para reproducir los valores esperados, se propone redondeo decimal convencional: `18,75 %` se presenta como `18,8 %`.

Si no hay registros válidos, los porcentajes se indicarán como no disponibles. Si no hay tickets cerrados puntuados, la media se indicará como no disponible; no se mostrará como cero.

## 5. Consola y exportación

La salida de consola deberá usar títulos, separadores y etiquetas claras. Las categorías y los estados podrán conservar los códigos originales del briefing.

Tras mostrar el resumen, se preguntará: `¿Deseas exportar los resultados a CSV? [s / n]`.

- `s`: exportar al fichero `results.csv` del directorio de trabajo.
- `n`: finalizar sin exportar.
- Cualquier otra respuesta: solicitar de nuevo una opción válida.
- Si no puede leerse una respuesta, finalizar sin exportar y comunicarlo.

El CSV de salida tendrá encabezados `metric,value` y **una métrica por fila**: totales, motivos de invalidez, cantidades y porcentajes por categoría y estado, distribución de puntuaciones y media. Las métricas sin valor disponible se dejarán vacías. Los nombres de métricas serán etiquetas fijas, no valores copiados del fichero de entrada.

Si `results.csv` ya existe, se solicitará confirmación antes de sobrescribirlo. Nunca se sobrescribirá el fichero de entrada.

## 6. Errores y privacidad

- Ante argumentos incorrectos, fichero inexistente o inaccesible, codificación inválida, CSV malformado o falta de columnas obligatorias, mostrar un error claro y finalizar con código distinto de cero, sin generar resultados parciales.
- Ante un fallo de exportación, informar del error sin presentar la exportación como satisfactoria.
- No imprimir, registrar ni exportar direcciones de email individuales, tampoco en errores o trazas.
- No mostrar valores individuales del CSV, ya que campos libres también podrían contener datos sensibles. Los errores usarán mensajes genéricos, sin reproducir rutas ni contenido recibido.
- No modificar ni compartir el CSV original.

## 7. Criterios de aceptación

Con el archivo de referencia y tras verificar que corresponde al conjunto descrito, el resultado deberá ser:

| Métrica                                                              | Valor esperado         |
| -------------------------------------------------------------------- | ---------------------- |
| Total / válidos / inválidos                                          | 100 / 96 / 4           |
| Categorías `TECHNICAL`, `BILLING`, `ACCESS`, `HR_QUERY`, `COMPLAINT` | 28 / 18 / 21 / 17 / 12 |
| Estados `OPEN`, `CLOSED`, `DISCARDED`                                | 27 / 56 / 13           |
| Puntuaciones 1, 2, 3, 4 y 5                                          | 2 / 5 / 10 / 22 / 17   |
| Tickets cerrados puntuados                                           | 56 de 56               |
| Media de satisfacción                                                | 3,84                   |
| Motivos: empresa, categoría, email y cerrado sin puntuación          | 1 cada uno             |

También deberá comprobarse: múltiples errores en una fila, puntuación no numérica o fuera de rango, CSV vacío, ausencia de puntuaciones, opciones de exportación, errores de lectura y ausencia de emails en consola y archivo exportado.

## 8. Cuestiones pendientes

- El contexto menciona inicialmente **1.000 filas**, pero después especifica **100** y proporciona resultados para 100. Se propone usar estos últimos como criterio de aceptación hasta confirmar el archivo.
- La descripción general pide un email «válido», mientras que la regla explícita solo exige `@`. Se ha confirmado aplicar esta última.
- Debe confirmarse la ubicación definitiva del script dentro del monorepo. La ruta indicada en el briefing es una referencia, no una estructura implementada.
- Los valores del CSV real no se han verificado; los resultados anteriores proceden del briefing.
