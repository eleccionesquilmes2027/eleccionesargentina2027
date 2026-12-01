# Modelo técnico inicial

## Principios
- Dato oficial y dato simulado en colecciones y contratos distintos.
- Todo dato publicado debe tener `sourceId`, `publishedAt`, `capturedAt`, `validationStatus`, `version`.
- Estados recomendados: `draft`, `pending_review`, `validated`, `published`, `rejected`, `superseded`.
- Ausencia de dato = `null`/desconocido, nunca cero implícito.
- Los escenarios registran dataset, versión de reglas, versión del motor y parámetros.

## Dominios previstos
- `sources`
- `sourceSnapshots`
- `elections`
- `jurisdictions`
- `electoralDistricts`
- `parties`
- `alliances`
- `candidates`
- `lists`
- `officialResults`
- `legislators`
- `parliamentaryBlocks`
- `blockMembershipHistory`
- `scenarios`
- `scenarioVersions`
- `auditEvents`
- `users`
- `roles`

## Nota
Es un esquema conceptual de arranque, no una migración lista para producción. La estructura final se definirá según los datasets oficiales y consultas necesarias; no se debe congelar una base de datos prematuramente.
