# Propuesta de arquitectura para Nexova

**Estado:** propuesta para orientar decisiones; no describe un backend implementado.

## Patrón arquitectónico

Se propone un **monolito modular con arquitectura hexagonal, organizado en capas**. FastAPI expondría una API común y sus módulos representarían dominios de negocio. Next.js sería la capa de presentación para las interfaces públicas e internas.

La propuesta encaja con Nexova porque sus áreas tienen reglas diferentes —selección, soporte externalizado y formación—, pero aún no hay evidencia de que deban desplegarse como servicios separados. También permite mantener aisladas las reglas comerciales de selección, como la tarifa estándar del 22 %, las aprobaciones para excepciones, el esquema de pago 30/30/40 y la garantía de reemplazo de seis meses.

La arquitectura hexagonal separa el dominio de sistemas externos mediante puertos y adaptadores. Esto es relevante porque Nexova utiliza un ATS interno, HubSpot, Zendesk y Google Workspace, pero todavía no ha decidido qué sistema será fuente de verdad para cada dato ni cómo se integrarán.

Dentro de cada módulo, las capas tendrían estas responsabilidades:

- **API:** routers y esquemas HTTP de entrada y salida.
- **Aplicación:** casos de uso y coordinación de operaciones.
- **Dominio:** entidades y reglas propias del negocio.
- **Infraestructura:** persistencia y adaptadores para sistemas externos.

La principal desventaja es el coste de definir y mantener límites, puertos y adaptadores. Para evitar complejidad prematura, empezar por selección y añadir módulos cuando haya requisitos concretos. Separar un módulo como servicio independiente solo si sus necesidades de escala, disponibilidad o despliegue lo justifican. Serverless puede evaluarse después para tareas puntuales, no como patrón inicial de toda la aplicación.

## Estructura de carpetas y dominios

Estructura propuesta para el backend:

```text
services/api/
├── pyproject.toml
├── uv.lock
└── src/nexova_api/
    ├── main.py
    ├── api/v1/router.py
    ├── core/
    │   ├── config.py
    │   ├── auth.py
    │   └── errors.py
    ├── modules/
    │   ├── talent_acquisition/
    │   │   ├── api/
    │   │   ├── application/
    │   │   ├── domain/
    │   │   └── infrastructure/
    │   ├── client_relationships/
    │   ├── training/
    │   └── support_operations/
    └── integrations/
        ├── ats/
        ├── hubspot/
        ├── zendesk/
        └── google_workspace/
```

Los módulos futuros pueden adoptar las mismas capas cuando se definan sus casos de uso; no es necesario crear código ni estructura vacía para ellos desde el inicio.

- **`talent_acquisition`:** solicitudes de búsqueda, candidatos, candidaturas, etapas, notas, ternas y reglas de selección. Una candidatura relaciona a un candidato con una vacante; una persona puede tener varias candidaturas.
- **`client_relationships`:** empresas y contactos cuando Nexova decida mantenerlos en su propio sistema. Si HubSpot sigue siendo la fuente de verdad, el módulo puede empezar consultándolo mediante un adaptador, sin duplicar escrituras.
- **`training`:** programas, inscripciones y progreso de participantes. El tracker existente es un frontend sobre una API compartida del curso, no el contrato de producción confirmado para Nexova.
- **`support_operations`:** procesos y métricas del servicio externalizado. No implica sustituir Zendesk ni replicar tickets hasta que se decida.
- **`integrations`:** conectores con ATS, HubSpot, Zendesk y Google Workspace; aíslan formatos y fallos de proveedores.
- **`core`:** configuración, autenticación, permisos comunes y errores HTTP. No debe convertirse en un depósito de reglas de negocio.

La API podría usar PostgreSQL para datos transaccionales, pero la base de datos y la propiedad de cada conjunto de datos siguen pendientes de decisión. UV gestionaría el entorno y las dependencias de Python, con versiones reproducibles mediante `uv.lock`.

## Consideraciones para el procesamiento de candidatos

Las utilidades existentes de [003-candidate-processing](../specs/003-candidate-processing/spec.md) modelan y procesan candidatos, vacantes y procesos de selección en TypeScript. Su alcance no incluye API, persistencia ni integraciones. Estas consideraciones complementan la arquitectura general de Nexova sin limitarla al dominio de selección:

- **Modelos y contratos:** relacionar `Candidate`, `Vacancy` y `SelectionProcess` con candidato, vacante y candidatura, respectivamente. Acordar la traducción de estados, etapas, notas y fechas al contrato de Nexova y al tracker; sus modelos y valores no son automáticamente equivalentes.
- **Scoring y ranking:** las reglas de puntuación implementadas son deterministas, no usan IA y se describen en los [requisitos de dominio](./domain-models-requirements.md). Antes de utilizarlas operativamente, definir cómo versionarlas y registrar la información necesaria para explicar los resultados. El ranking debe apoyar la revisión humana, no suponerse una decisión automática de contratación.
- **Integración entre lenguajes:** las utilidades son TypeScript y la API propuesta sería Python. Queda por decidir cómo reutilizar o trasladar las reglas sin crear implementaciones divergentes; todavía no existe esa integración.
- **Validación y privacidad:** validar los datos en los límites del sistema antes de procesarlos. Los validadores existentes cubren las reglas del ejercicio y la comprobación de email es básica, no de producción. Los requisitos expresan los salarios en USD, pero queda por acordar su periodicidad y el tratamiento de otras monedas; salarios y notas requieren controles de acceso y tratamiento de datos adecuados.
- **Métricas:** `calculateVacancyFillRate` calcula el porcentaje de procesos en `Hired` sobre el total de procesos, no necesariamente el porcentaje de vacantes cubiertas. Definir ambas métricas por separado antes de publicarlas.

## Routers, endpoints y autenticación

Los routers se agruparían por dominio bajo `/api/v1`, incluidos desde `api/v1/router.py`. Los endpoints siguientes son una propuesta inicial; los permisos por rol aún deben definirse.

| Dominio                     | Método   | Ruta                                                                 | Descripción                                                                       | Autenticación                    |
| --------------------------- | -------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------- |
| Selección: vacantes         | `GET`    | `/api/v1/requisitions`                                               | Lista solicitudes de búsqueda con filtros y paginación.                           | Sí                               |
| Selección: vacantes         | `POST`   | `/api/v1/requisitions`                                               | Crea una solicitud de búsqueda.                                                   | Sí                               |
| Selección: vacantes         | `GET`    | `/api/v1/requisitions/{requisition_id}`                              | Consulta el detalle de una solicitud.                                             | Sí                               |
| Selección: vacantes         | `PATCH`  | `/api/v1/requisitions/{requisition_id}`                              | Actualiza campos permitidos de la solicitud.                                      | Sí                               |
| Selección: candidatos       | `GET`    | `/api/v1/candidates`                                                 | Busca candidatos para uso interno.                                                | Sí                               |
| Selección: candidatos       | `POST`   | `/api/v1/candidates`                                                 | Registra un candidato recibido por una vía interna.                               | Sí                               |
| Selección: candidatos       | `GET`    | `/api/v1/candidates/{candidate_id}`                                  | Consulta el perfil según permisos.                                                | Sí                               |
| Selección: candidatos       | `PATCH`  | `/api/v1/candidates/{candidate_id}`                                  | Corrige datos permitidos del perfil.                                              | Sí                               |
| Selección: registro público | `POST`   | `/api/v1/public/talent-profiles`                                     | Recibe un perfil para el banco de talento, si se aprueba el tratamiento de datos. | No; requiere controles antiabuso |
| Selección: candidaturas     | `GET`    | `/api/v1/applications`                                               | Lista candidaturas con filtros por vacante, estado o etapa.                       | Sí                               |
| Selección: candidaturas     | `POST`   | `/api/v1/requisitions/{requisition_id}/applications`                 | Vincula un candidato a una vacante.                                               | Sí                               |
| Selección: candidaturas     | `GET`    | `/api/v1/applications/{application_id}`                              | Consulta el detalle de una candidatura.                                           | Sí                               |
| Selección: candidaturas     | `PATCH`  | `/api/v1/applications/{application_id}`                              | Actualiza campos editables de la candidatura.                                     | Sí                               |
| Selección: candidaturas     | `POST`   | `/api/v1/applications/{application_id}/stage-transitions`            | Cambia la etapa y registra el cambio.                                             | Sí                               |
| Selección: notas            | `GET`    | `/api/v1/applications/{application_id}/notes`                        | Lista notas internas de la candidatura.                                           | Sí                               |
| Selección: notas            | `POST`   | `/api/v1/applications/{application_id}/notes`                        | Añade una nota interna.                                                           | Sí                               |
| Selección: notas            | `DELETE` | `/api/v1/applications/{application_id}/notes/{note_id}`              | Elimina una nota según permisos y política de auditoría.                          | Sí                               |
| Selección: ternas           | `POST`   | `/api/v1/requisitions/{requisition_id}/shortlists`                   | Crea una terna para presentar al cliente.                                         | Sí                               |
| Selección: ternas           | `GET`    | `/api/v1/shortlists/{shortlist_id}`                                  | Consulta candidatos y estado de presentación.                                     | Sí                               |
| Selección: ternas           | `POST`   | `/api/v1/shortlists/{shortlist_id}/client-feedback`                  | Registra respuesta y comentarios del cliente.                                     | Sí                               |
| Selección: aprobaciones     | `POST`   | `/api/v1/requisitions/{requisition_id}/commercial-approval-requests` | Solicita aprobación para una excepción comercial.                                 | Sí                               |
| Selección: aprobaciones     | `PATCH`  | `/api/v1/commercial-approval-requests/{request_id}`                  | Aprueba o rechaza la excepción por un usuario autorizado.                         | Sí                               |
| Clientes                    | `GET`    | `/api/v1/clients`                                                    | Consulta clientes; depende de la decisión sobre HubSpot como fuente de verdad.    | Sí                               |
| Clientes                    | `GET`    | `/api/v1/clients/{client_id}`                                        | Consulta un cliente y sus referencias relevantes.                                 | Sí                               |
| Formación, futura           | `GET`    | `/api/v1/training/programs`                                          | Lista programas formativos publicados.                                            | Sí                               |
| Formación, futura           | `POST`   | `/api/v1/training/programs/{program_id}/enrollments`                 | Registra una inscripción.                                                         | Sí                               |
| Formación, futura           | `GET`    | `/api/v1/training/enrollments/{enrollment_id}`                       | Consulta inscripción y progreso.                                                  | Sí                               |
| Soporte, futuro             | `GET`    | `/api/v1/support/metrics`                                            | Consulta métricas agregadas; no sustituye la gestión de tickets de Zendesk.       | Sí                               |

FastAPI validaría un JWT de acceso enviado como `Authorization: Bearer <token>` en cada ruta protegida. La autenticación identifica al usuario; cada caso de uso también debe comprobar autorización por acción y recurso, por ejemplo, quién puede ver notas o aprobar excepciones comerciales. No se debe ofrecer un endpoint público para consultar candidatos.

El registro público se encuentra fuera del alcance implementado del formulario actual: su envío es simulado y no persiste datos. No habilitar `/public/talent-profiles` hasta acordar aviso y base legal, permisos, retención y eliminación de información personal.

## Comunicación entre Next.js y FastAPI

El monorepo contendría aplicaciones Next.js bajo `uis/` y la API FastAPI bajo `services/api/`. Next.js consumiría REST mediante `fetch`; se centralizarían en un cliente común la URL, las cabeceras, la serialización y el manejo de errores. FastAPI expondría OpenAPI como contrato para rutas, campos y respuestas. Los contratos de la API compartida del tracker del curso no se asumirían como contrato definitivo de Nexova.

En desarrollo, Next.js y FastAPI podrían ejecutarse en `http://localhost:3000` y `http://localhost:8000`. Una variable `NEXT_PUBLIC_API_URL` definiría la URL base que necesita el navegador; no contiene secretos. Credenciales, claves de firma JWT y secretos de integración permanecerían en variables privadas del backend. Los valores reales no se versionan. Las variables `NEXT_PUBLIC_*` suelen quedar incorporadas al compilar Next.js, por lo que se configura el valor correspondiente a cada entorno durante el build.

En producción, ambos servicios usarían HTTPS. El acceso JWT se enviaría en la cabecera `Authorization`. Si se adopta una cookie `HttpOnly` para renovar la sesión, debe configurarse como `Secure` y `SameSite` en producción, y protegerse frente a CSRF cuando corresponda. Nunca guardar tokens en `localStorage`.

**CORS** controla qué orígenes pueden hacer solicitudes desde el navegador; no autentica ni reemplaza JWT. FastAPI permitiría explícitamente `http://localhost:3000` en desarrollo y el origen real de Next.js en producción, junto con métodos y cabeceras necesarios como `Authorization` y `Content-Type`. No usar `*` junto con credenciales. Si se usa un proxy de mismo origen en el futuro, el navegador llamaría a Next.js y CORS no sería necesario entre navegador y API.

## Riesgos técnicos y prevención

| Riesgo concreto                                                                           | Consecuencia para Nexova                                                                                                                | Prevención                                                                                                                              |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| No decidir si ATS, HubSpot o la API nueva es fuente de verdad para candidatos y clientes. | Datos duplicados o desactualizados; el tracker podría mostrar una etapa distinta del ATS.                                               | Decidir por entidad el sistema propietario, guardar identificadores externos y definir sincronización antes de integrar.                |
| Adoptar como definitivo el contrato `/records` del tracker compartido.                    | El modelo puede no expresar vacantes, candidaturas y ternas reales; respuestas de notas/listado del curso tienen contratos incompletos. | Diseñar un contrato Nexova versionado, verificar esquemas externos y traducirlos con adaptadores.                                       |
| Aplicar reglas comerciales solo en Next.js o de forma genérica.                           | Descuentos bajo 22 %, condiciones de pago o garantías incorrectas podrían aceptarse o aplicarse a servicios equivocados.                | Mantener reglas y aprobaciones en el dominio de selección y validarlas en FastAPI; asociar cada garantía a su servicio.                 |
| Confiar en JWT sin autorización por recurso.                                              | Usuarios podrían acceder a candidaturas o notas internas ajenas a su función.                                                           | Definir roles y verificar permisos por acción y recurso en backend; auditar accesos y cambios.                                          |
| CORS, cookies y entornos configurados de manera distinta.                                 | Fallos de llamadas en navegador o exposición de la API a orígenes no autorizados; riesgo CSRF si se usan cookies.                       | Permitir orígenes explícitos, no usar comodines con credenciales y probar autenticación, CORS y CSRF en desarrollo y producción.        |
| Una integración lenta o caída bloquea el trabajo interno.                                 | Consultores no pueden consultar o actualizar candidaturas cuando falla ATS o HubSpot.                                                   | Aislar proveedores con adaptadores, usar tiempos límite y reintentos controlados; hacer idempotentes los procesos repetibles.           |
| Falta de observabilidad en procesos y servicios.                                          | Nexova descubre tarde estados sin actualizar o búsquedas ejecutivas sin candidatos calificados al llegar a la cuarta semana.            | Registrar cambios con identificadores de correlación, medir errores y antigüedad de procesos, y alertar sobre esos umbrales de negocio. |

Antes de conectar datos reales, priorizar la decisión de fuente de verdad, permisos, retención y tratamiento de datos personales. La API y las integraciones deben reflejar esas decisiones, no sustituirlas.
