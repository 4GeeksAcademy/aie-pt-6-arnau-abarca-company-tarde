# Análisis de incidencias

Utilidad local para validar un CSV de incidencias de Nexova y resumir sus métricas agregadas.

## Requisitos

- Python 3; la versión disponible durante la preparación y validación es 3.12.15.
- Utiliza únicamente la biblioteca estándar de Python, sin dependencias externas.

## Ejecución prevista

Desde la raíz del repositorio:

```bash
python3 scripts/incidents-analysis/analyze.py specs/005-analizador-archivo-incidentes/incidents-nexova.csv
```

El argumento es la ruta del CSV de entrada. El script mostrará los resultados y preguntará si se exportan como `results.csv` en el directorio de trabajo.

## Datos y privacidad

El archivo de entrada debe ser CSV UTF-8, separado por comas y con encabezado. Los campos y reglas están definidos en [la especificación](../../specs/005-analizador-archivo-incidentes/spec.md).

El CSV puede contener correos y otros datos sensibles. No modificarlo ni compartirlo con herramientas externas. La salida prevista contiene solo métricas agregadas, sin valores individuales ni correos, incluso en los errores.

## Estado de verificación

El script se ejecutó localmente con el CSV de referencia sin exportación. Los resultados coinciden exactamente con la especificación: 100 filas, 96 válidas y 4 inválidas; las categorías, estados, distribuciones de satisfacción y media 3,84 fueron comprobados. El archivo de entrada no se modificó.

La ejecución no fue enviada a herramientas externas. Las comprobaciones sintéticas cubrieron errores de lectura, validación, exportación y privacidad. No se verificó un despliegue ni la integración con backend o frontend.
