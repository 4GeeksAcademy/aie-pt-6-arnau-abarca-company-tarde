# Análisis de incidencias

Utilidad local prevista para validar un CSV de incidencias de Nexova y resumir sus métricas agregadas. El script todavía no está implementado.

## Requisitos

- Python 3; la versión disponible durante la preparación es 3.12.15. La ejecución del script aún no se ha verificado.
- Se prevé utilizar únicamente la biblioteca estándar de Python, sin dependencias externas.

## Ejecución prevista

Desde la raíz del repositorio, una vez implementado el script:

```bash
python3 data/pipelines/incidents-analysis/analyze.py specs/005-analizador-archivo-incidentes/incidents-nexova.csv
```

El argumento es la ruta del CSV de entrada. El script mostrará los resultados y preguntará si se exportan como `results.csv` en el directorio de trabajo.

## Datos y privacidad

El archivo de entrada debe ser CSV UTF-8, separado por comas y con encabezado. Los campos y reglas están definidos en [la especificación](../../../specs/005-analizador-archivo-incidentes/spec.md).

El CSV puede contener correos y otros datos sensibles. No modificarlo ni compartirlo con herramientas externas. La salida prevista contiene solo métricas agregadas, sin valores individuales ni correos, incluso en los errores.

## Estado de verificación

No se ha ejecutado ni validado el script o el CSV de referencia. Los resultados esperados figuran en la especificación y están pendientes de comprobación.