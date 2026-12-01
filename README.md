# ARGENTINA 2027 — Boceto funcional 0.1.0

Primera entrega de interfaz ejecutable para el Centro de Análisis Electoral.

## Qué funciona en esta versión
- Interfaz responsive con navegación entre módulos.
- Simulador demostrativo editable.
- Ajuste de porcentajes y magnitud de bancas.
- Asignación ilustrativa D’Hondt.
- Guardado de escenario en el almacenamiento local del navegador.
- Exportación e importación manual del escenario mediante JSON (exportación implementada).
- Configuración inicial de Firebase, Hosting estático y reglas Firestore de solo lectura pública.

## Qué NO está terminado
Esta entrega no es todavía el sistema electoral de producción:
- No contiene datos electorales oficiales cargados.
- No implementa reglas legales completas por categoría, distrito y elección.
- La asignación D’Hondt es un ejemplo genérico y no debe usarse para inferir bancas reales.
- No están implementados aún el panel de administración, la autenticación administrativa ni la base de datos operativa.
- Firebase queda preparado para configuración, pero no está vinculado a un proyecto real.
- Los módulos de Congreso, mapa, histórico y comparador son estructura visual inicial.

Los datos visibles son ficticios e ilustrativos. No son encuestas, resultados ni proyecciones.

## Requisitos
- Node.js 20.9 o superior
- npm
- Cuenta GitHub y proyecto Firebase para publicar (no incluidos).

## Ejecutar localmente
```bash
npm install
npm run dev
```
Abrir http://localhost:3000

## Preparar Firebase
1. Crear un proyecto Firebase.
2. Registrar una aplicación web.
3. Copiar las variables de configuración a `.env.local` usando `.env.example`.
4. Activar Authentication solo cuando se implemente el flujo de administración.
5. Crear Firestore y publicar `firestore.rules`.
6. Instalar Firebase CLI: `npm install -g firebase-tools`.
7. Ejecutar `firebase login`, `firebase use --add` y `npm run build`.
8. Ejecutar `firebase deploy --only hosting`.

El proyecto usa exportación estática (`out`) para reducir dependencias de funciones de servidor y mantener una ruta de despliegue económica. No habilites facturación sin revisar antes los límites y necesidades reales.

## Próxima etapa técnica
1. Modelo de datos oficial con fuente, fecha, validación y versión.
2. Motor electoral argentino por normativa versionada: presidencial, Diputados, Senado y reglas provinciales.
3. Pruebas unitarias y casos de control contra resultados oficiales.
4. Importación de datasets y administración con autenticación y permisos.
5. Persistencia pública de datos validados y escenarios compartibles.
6. Congreso, mapa y comparador con datos reales.

## Seguridad
Las reglas Firestore incluidas bloquean escrituras y lecturas generales. No las abras para “hacer que funcione”. La configuración pública Firebase del frontend no es un secreto; las claves privadas, credenciales de servicio y contraseñas nunca deben publicarse en GitHub ni enviarse por chat.


## Datos electorales verificados — primera integración

La rama `feat/datos-electorales-verificados` incorpora un primer conjunto estructurado en `data/electoral.ts`:

- Las 24 jurisdicciones argentinas (23 provincias y la Ciudad Autónoma de Buenos Aires).
- Registro de procesos nacionales 2023 y 2025 con estado de cobertura explícito.
- Resultados definitivos de la categoría presidencial de las elecciones generales del 22 de octubre de 2023, con participación, votos emitidos, afirmativos, blancos, nulos y votos por agrupación.
- Registro de fuentes primarias de la Cámara Nacional Electoral y la Dirección Nacional Electoral.
- Estado de calendario 2027: no se muestran fechas, candidaturas ni encuestas como confirmadas sin documentación oficial.

**Criterio de publicación:** los resultados de 2025 tienen actas definitivas disponibles en la CNE, pero su transcripción y control de consistencia por distrito todavía están pendientes. El dataset DINE 2025 es de escrutinio provisorio y se mantiene identificado como tal. Los módulos no deben mezclar provisorios y definitivos ni tratar datos pendientes como cifras verificadas.

Para la elección presidencial 2023, los porcentajes se expresan sobre votos afirmativos. La ficha identifica el escrutinio como definitivo y enlaza el portal oficial de actas de la CNE.


### Segunda vuelta presidencial 2023

Se incorpora como proceso independiente el balotaje del 19 de noviembre de 2023, con resultados definitivos nacionales de Javier Milei (14.554.560 votos; 55,65%) y Sergio Massa (11.598.720; 44,35%), más los totales de votos afirmativos, blancos, nulos, válidos y emitidos. La consolidación nacional se referencia a las actas definitivas de las Juntas Electorales Nacionales publicadas por la CNE; no se confunde con el escrutinio provisorio de la noche electoral.


## Módulos institucionales y reglas electorales

Se agregan enlaces trazables a las nóminas oficiales de Diputados y Senado, datos abiertos de bloques e interbloques, registro de partidos reconocidos y fuentes provinciales. El registro del Ministerio del Interior informa, con corte publicado al 30/04/2026, 44 partidos nacionales y 710 partidos de distrito. Las alianzas se deben verificar por distrito y proceso electoral; no se equiparan automáticamente con los bloques legislativos.

El simulador legislativo incorpora el piso del 3% del padrón distrital y el método D'Hondt para Diputados, y el reparto 2–1 del Senado. Se explicitan las condiciones constitucionales de primera vuelta presidencial (más del 45%, o al menos 40% con más de 10 puntos de ventaja). Los resultados del simulador son escenarios hipotéticos: para convertirlos en una simulación distrital completa faltan seleccionar jurisdicción y conectar padrón y bancas oficiales por distrito.

El mapa incorpora el selector federal de 24 jurisdicciones. Los resultados presidenciales 2023 aún no están transcritos por distrito en esta etapa; no se extrapolan cifras nacionales a las provincias. La nómina nominal de autoridades provinciales también queda pendiente de verificación individual con cada gobierno provincial. Estas limitaciones se muestran en la interfaz para no presentar datos incompletos como información confirmada.


### Autoridades provinciales: primera carga verificada

El directorio de autoridades muestra ahora una primera carga parcial de gobernadores contrastados en portales oficiales de sus respectivos gobiernos: Buenos Aires (Axel Kicillof), Corrientes (Juan Pablo Valdés), Chaco (Leandro Zdero) y Río Negro (Alberto Weretilneck). Cada registro incluye jurisdicción, cargo, fecha de verificación y enlace a la fuente institucional.

Las otras 20 jurisdicciones siguen marcadas como pendientes. No se completan mediante recopilaciones periodísticas o bases de terceros: cada nombre se incorporará cuando exista una fuente primaria provincial verificable. La fecha de consulta de esta carga es 01/12/2026.
