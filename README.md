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
- La cobertura oficial es parcial: incorpora resultados presidenciales definitivos 2023 y metadatos de procesos 2025/2027; no equivale a una base completa de resultados por distrito y categoría.
- No implementa reglas legales completas por categoría, distrito y elección.
- La asignación D’Hondt es un ejemplo genérico y no debe usarse para inferir bancas reales.
- No están implementados aún el panel de administración, la autenticación administrativa ni la base de datos operativa.
- Firebase queda preparado para configuración, pero no está vinculado a un proyecto real.
- Los módulos de Congreso, mapa y comparador siguen en etapa de estructura; el histórico contiene resultados presidenciales 2023 y estados de cobertura para otros procesos.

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
4. Importación de datasets oficiales por distrito y categoría, con controles de consistencia y administración con autenticación y permisos.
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


## Actualización de datos y calendario — 1 de diciembre de 2026

La rama `feat/calendario-2027-y-datos-verificados` incorpora:

- Calendario nacional 2027: 24 de octubre como fecha prevista por el artículo 53 del Código Electoral Nacional; la convocatoria formal sigue pendiente.
- Estado de las PASO nacionales separado de la fecha general: su realización queda pendiente del trámite legislativo de la reforma electoral.
- Primer registro de hitos provinciales de 2027 con estado documental diferenciado: decreto publicado, anuncio pendiente de formalización o fecha legal prevista.
- Vínculos directos a los decretos oficiales de Neuquén (1860/2026) y Chubut (1872/2026), y al cronograma electoral oficial de Salta.
- La CNE publica las actas de escrutinio definitivo 2025 para los 24 distritos. La consulta estadística por mesa/zona del sistema de escrutinio definitivo es una herramienta complementaria: el acta de cada Junta Electoral Nacional es el documento jurídicamente definitivo.
- El dataset descargable de la DINE 2025 sigue siendo de escrutinio provisorio. No se utiliza para completar ni reemplazar cifras definitivas.

**Pendiente de carga:** transcribir y validar las actas 2025 distrito por distrito y categoría por categoría; conciliar totales de votos, mesas y agrupaciones; incorporar metadatos de fuente, versión, fecha de captura y estado de validación. Hasta completar esa tarea, la interfaz informa cobertura pendiente en vez de mostrar totales no verificados.

### Fuentes consultadas

- CNE — [Actas de escrutinio definitivo, elecciones generales 2025](https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php).
- CNE — [Consulta estadística de escrutinios definitivos](https://www.padron.gob.ar/publica/index.php).
- DINE — [Resultados provisionales 2025](https://datos.mininterior.gob.ar/dataset/elecciones_legislativas_2025).
- Boletín Oficial de Neuquén — [Decreto 1860/2026](https://boficial.neuquen.gov.ar/LeyesDecretosDetalle?Id=426435).
- Portal Electoral de Chubut — [Decreto 1872/2026](https://electoralchubut.gob.ar/wp-content/uploads/2026/11/DTO-1872.pdf).
- Salta — [Cronograma electoral 2027](https://electoralsalta.gob.ar/informacion/2027/cronograma.pdf).


## Cobertura de las elecciones legislativas nacionales 2025

Se incorporó `data/legislative2025.ts` con una matriz de los 24 distritos y las bancas sometidas a renovación, conforme al Decreto 335/2025:

- 127 bancas de Diputados en los 24 distritos.
- 24 bancas de Senado en 8 distritos: CABA, Chaco, Entre Ríos, Neuquén, Río Negro, Salta, Santiago del Estero y Tierra del Fuego.
- La CNE publica las actas de escrutinio definitivo de los 24 distritos.
- La matriz no contiene resultados por agrupación ni porcentajes: la transcripción estructurada y conciliación contra las actas siguen pendientes.

La interfaz del histórico ahora muestra la matriz de cargos por distrito y los enlaces a la normativa y a las actas. No se debe interpretar el número de bancas a renovar como resultado electoral ni como composición partidaria.

Fuentes:
- [Decreto 335/2025 — texto oficial](https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto).
- [CNE — Actas definitivas de las elecciones generales 2025](https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php).
- [CNE — Consulta estadística de escrutinios definitivos y condiciones de uso](https://www.padron.gob.ar/publica/index.php).

### Primera transcripción de resultados definitivos 2025

Se incorpora `data/legislative2025Results.ts` con los resultados de Diputados y Senadores de Entre Ríos, transcritos del Acta N.º 229 de la Junta Electoral Nacional (11/11/2025). La interfaz muestra votos por agrupación, afirmativos, blancos, nulos, emitidos, participación y controles de conciliación.

- La suma de votos por agrupación coincide con los votos afirmativos en ambas categorías.
- Afirmativos + blancos + nulos coincide con el total de votos emitidos en ambas categorías.
- Los votos recurridos declarados válidos se informan como subconjunto de los afirmativos; los votos de identidad impugnada declarados nulos, como subconjunto de los nulos. No se vuelven a sumar.
- La cobertura sigue siendo parcial: Entre Ríos es el primer distrito transcripto. Los otros 23 distritos continúan pendientes y no se interpretan como cero.

Fuente primaria: [Acta N.º 229 — Junta Electoral Nacional, Entre Ríos](https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/ENTRE%20RIOS.pdf).

### Segunda transcripción de resultados definitivos 2025: Santa Fe

Se incorpora una transcripción de la categoría Diputados nacionales del Acta N.º 10 de la Junta Electoral Nacional de Santa Fe (30/10/2025), publicada por la CNE: [PDF oficial](https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20FE.pdf).

- 8.425 mesas; 2.879.963 electores habilitados; 1.807.816 votantes; participación 62,77%.
- Se transcriben las 16 agrupaciones y los votos en blanco (40.370) y nulos (86.918).
- **Advertencia de consistencia del documento:** el acta impresa informa 1.720.898 votos afirmativos, pero la suma de las 16 agrupaciones es 1.680.528. Además, 1.680.528 + 40.370 + 86.918 = 1.807.816, que coincide con los votos emitidos. Se conserva el valor impreso en un campo separado y se muestra el total conciliado por suma de agrupaciones; Santa Fe queda marcado como “transcripta · revisar discrepancia”, no como validado.
- El acta nacional de Santa Fe cubre Diputados; no se carga categoría Senado para ese distrito.

No se corrige silenciosamente la cifra del acta ni se oculta la discrepancia. Antes de validar Santa Fe hay que obtener una aclaración documental de la Junta Electoral Nacional o contrastar con una publicación oficial complementaria.

### Inventario de actas oficiales por distrito — actualización

Se enlazaron individualmente los 24 PDF de actas de escrutinio definitivo publicados por la Cámara Nacional Electoral. El enlace de cada jurisdicción apunta al documento original de su Junta Electoral Nacional. Esto completa el inventario documental, no la transcripción de resultados: Entre Ríos permanece conciliada, Santa Fe queda en revisión por una discrepancia del total afirmativo y los otros 22 distritos están pendientes de transcripción.

### Nuevas transcripciones: Córdoba, Jujuy y Neuquén

Se agregan las actas definitivas de Córdoba (03/11/2025), Jujuy (30/10/2025) y Neuquén (04/11/2025), con votos por agrupación y controles de conciliación.

- **Córdoba:** Diputados; 2.036.177 emitidos, 1.953.503 afirmativos, 29.904 blancos y 52.770 nulos. Las 18 agrupaciones suman exactamente los afirmativos. El cuerpo del PDF dice Acta 21, aunque el título del archivo publicado por CNE la rotula Acta 22; queda anotado.
- **Jujuy:** Diputados; 426.235 emitidos, 408.817 afirmativos, 4.415 blancos y 13.003 nulos. Las siete agrupaciones suman exactamente los afirmativos.
- **Neuquén:** Diputados y Senado; las agrupaciones y totales de cada categoría concilian. El encabezado del acta informa 438.793 votantes, pero ambas categorías consignan 438.824 votos emitidos: diferencia de 31. Se conserva el dato del encabezado y queda marcado para revisión.

La cobertura estructurada pasa a cinco distritos: tres transcripciones conciliadas nuevas/anteriores (Entre Ríos, Córdoba y Jujuy) más Neuquén y Santa Fe en revisión. Los 19 distritos restantes siguen pendientes.

### Cuarta transcripción conciliada: San Luis

Se incorpora el Acta N.º 20 de la Junta Electoral Nacional de San Luis (30/10/2025), categoría Diputados nacionales. El documento informa 276.942 votos emitidos, 260.110 afirmativos, 5.954 blancos y 10.878 nulos. Las seis agrupaciones transcritas suman exactamente los afirmativos.

El acta indica que el cómputo ya incluye los votos de electores privados de libertad y residentes en el exterior. No informa en el cuadro consultado electores habilitados, votantes ni cantidad de mesas; esos campos quedan como “s/d”, no como cero ni como estimaciones.

### Quinta transcripción distrital: Corrientes (en revisión)

Se incorpora el Acta N.º 16 de la Junta Electoral Nacional de Corrientes (03/10/2025), categoría Diputados nacionales. Informa 651.679 electores, 570.925 votantes y 59,99% de participación. Las cinco agrupaciones suman 548.814 votos; blancos 8.111 y nulos 14.000.

**Discrepancia del acta:** el total afirmativo impreso es 556.925, exactamente 8.111 más que la suma de las agrupaciones, y la diferencia coincide con los votos en blanco. La suma de agrupaciones + blancos + nulos sí coincide con los 570.925 emitidos. Se guarda el total impreso por separado y Corrientes queda en revisión, igual que Santa Fe, hasta obtener aclaración documental.

### Nuevas transcripciones conciliadas: Buenos Aires y Chaco

Se incorporan las actas definitivas de ambas jurisdicciones, con los resultados por agrupación y controles aritméticos.

- **Buenos Aires — Acta N.º 26 (06/11/2025):** 13.506.058 electores, 9.127.527 votantes (67,58%), 38.760 mesas. Diputados: 8.809.851 afirmativos, 105.964 blancos y 211.712 nulos. Las 15 agrupaciones coinciden exactamente con el total afirmativo.
- **Chaco — Acta N.º 11 (31/10/2025):** 1.015.299 electores, 662.409 votantes (65,24%), 2.979 mesas. Senado: 636.663 afirmativos, 14.580 blancos y 11.166 nulos. Diputados: 584.643 afirmativos, 68.353 blancos y 9.413 nulos. Las diez agrupaciones de cada categoría concilian exactamente con sus afirmativos y ambas categorías cierran en 662.409 emitidos.

Ambos distritos quedan en estado transcripto y conciliado, con enlace a sus actas primarias.

### Nuevas transcripciones conciliadas: Catamarca y Chubut

- **Catamarca — Acta N.º 17 (03/11/2025):** 348.002 electores, 235.296 votantes (67,61%), 1.470 mesas. Diputados: 220.737 afirmativos, 7.991 blancos y 6.568 nulos. Las nueve agrupaciones concilian exactamente con los afirmativos y el total emitido.
- **Chubut — Acta N.º 05/2025 (04/11/2025):** 487.984 electores, 341.614 votantes (70,01%), 1.452 mesas. Diputados: 318.660 afirmativos, 8.391 blancos y 14.563 nulos. Las ocho agrupaciones concilian exactamente. El acta detalla 138 votos recurridos válidos y 14 impugnados válidos, incluidos dentro de los afirmativos y no sumados nuevamente.

Ambas transcripciones quedan conciliadas contra sus actas originales.

### Nueva tanda de actas: Formosa, La Pampa, La Rioja y Mendoza

Se incorporan cuatro actas nacionales definitivas, con transcripción por agrupación y controles:

- **Formosa — Acta 25 (18/11/2025):** 495.483 electores, 335.282 votantes (67,67%), 1.512 mesas ordinarias. Diputados: 327.855 afirmativos, 3.343 blancos y 4.084 nulos. Cinco agrupaciones; conciliación exacta.
- **La Pampa — Acta Ocho (30/10/2025):** 306.139 electores, 209.377 votantes (68,39%), 915 mesas ordinarias. Diputados: 202.761 afirmativos, 2.595 blancos y 4.021 nulos. Cinco agrupaciones; conciliación exacta.
- **La Rioja — Acta Catorce (30/10/2025):** 310.504 electores, 216.852 votantes (69,84%), 1.324 mesas. Diputados: el acta informa 208.354 afirmativos; la suma de las siete agrupaciones transcritas es 208.358. La diferencia es de cuatro votos; se conserva el total del acta y queda en revisión.
- **Mendoza — Acta 22 (05/11/2025):** 1.555.582 electores, 1.067.366 votantes (68,65%), 4.445 mesas ordinarias. Diputados: 1.009.980 afirmativos, 26.099 blancos y 31.287 nulos. Ocho agrupaciones; conciliación exacta.

Las cantidades de mesas indicadas son las ordinarias informadas en el acta; los cómputos incorporan separadamente los resultados de electores privados de libertad y residentes en el exterior cuando así lo señala la Junta.

### Nueva tanda de actas nacionales: Misiones, Río Negro, Salta y Santa Cruz

- **Misiones — Acta 10 (31/10/2025):** 1.013.980 electores, 628.801 votantes (62,01%), 2.931 mesas. Diputados: 605.513 afirmativos, 8.860 blancos y 14.436 nulos. Las once agrupaciones concilian exactamente. El acta, sin embargo, informa 628.809 votos emitidos en el detalle, ocho más que los votantes indicados en el encabezado; queda en revisión hasta aclarar esa diferencia.
- **Río Negro — Acta 170 (01/11/2025):** 616.451 electores, 427.896 votantes (69,41%), 1.846 mesas. Senado: 404.581 afirmativos, 10.305 blancos y 13.010 nulos. Diputados: 384.305 afirmativos, 32.858 blancos y 10.733 nulos. Ambas categorías concilian por agrupación y total emitido.
- **Salta — Acta 15 (05/11/2025):** 1.122.179 electores, 743.821 votantes (66,28%), 3.373 mesas. Senado: 689.899 afirmativos, 29.815 blancos y 24.107 nulos. Diputados: 640.652 afirmativos, 82.812 blancos y 20.357 nulos. Las nueve agrupaciones de cada categoría concilian.
- **Santa Cruz — Acta 7 (31/10/2025):** 273.145 electores, 176.216 votantes (64,51%), 881 mesas. Diputados: 166.277 afirmativos, 2.229 blancos y 7.710 nulos. Las ocho agrupaciones concilian. El documento también contiene una categoría local del circuito Cañadón Seco, que no se mezcla con la elección nacional.

San Juan no se incorporó en esta tanda: el enlace directo del inventario de la CNE no pudo recuperarse durante la consulta. Se conserva como pendiente hasta localizar una copia oficial accesible.

### Nueva tanda: Santiago del Estero y Tierra del Fuego

- **Santiago del Estero — Acta 14 (31/10/2025):** 828.479 electores, 606.179 votos emitidos (73,17%), 4.728 mesas. Senado: 585.393 afirmativos, 10.475 blancos y 10.311 nulos. Diputados: 564.752 afirmativos, 33.390 blancos y 8.037 nulos. Las siete agrupaciones de cada categoría concilian exactamente.
- **Tierra del Fuego — Acta 8 (30/10/2025):** 154.189 electores, 108.565 votantes (70,41%), 455 mesas. Senado: 101.332 afirmativos, 2.707 blancos y 4.526 nulos. Diputados: 96.804 afirmativos, 7.648 blancos y 4.113 nulos. Los 239 recurridos válidos y 5 impugnados válidos están incluidos en los afirmativos; no se suman aparte. Las agrupaciones concilian en ambas categorías.

### Estado de cobertura luego de la tanda Santiago del Estero / Tierra del Fuego

- 16 distritos con transcripción conciliada y validada contra el acta.
- 5 distritos con transcripción y discrepancia documental que requiere revisión: Corrientes, La Rioja, Misiones, Neuquén y Santa Fe.
- 3 distritos pendientes de transcripción: Ciudad Autónoma de Buenos Aires, San Juan y Tucumán.

Los PDFs de Santiago del Estero y Tierra del Fuego se revisaron visualmente, incluyendo las páginas con cuadros de resultados y la consulta definitiva firmada. No se usaron los formularios vacíos de actas de mesa como sustituto de resultados definitivos.


### Cifras parciales no cotejadas con la CNE — CABA, San Juan y Tucumán

Se incorporó un conjunto separado `legislative2025UnverifiedFigures` en `data/legislative2025Results.ts`. Contiene cifras parciales recuperadas de publicaciones secundarias que informan resultados del escrutinio definitivo. **No están cotejadas contra las actas definitivas firmadas por la Cámara Nacional Electoral y no deben presentarse como resultados validados.**

- **CABA:** se agregan los votos publicados para las cuatro fuerzas principales en Senado y Diputados, junto con los totales parciales recuperados. El desglose de agrupaciones es incompleto y hay diferencias entre la suma de agrupaciones y los afirmativos reconstruidos; blancos y nulos quedan como `null`.
- **San Juan:** se agregan 441.252 afirmativos, 4.599 blancos, 7.590 nulos y los votos de las tres fuerzas principales. Falta el desglose de las agrupaciones restantes.
- **Tucumán:** se agregan las nueve agrupaciones de Diputados, 1.039.887 afirmativos, 9.772 blancos y 17.851 nulos. La suma aritmética cierra en 1.067.510 votantes, pero no se cotejó contra el acta de la CNE.

Los tres distritos conservan `published-pending-transcription` en la matriz oficial. El nuevo conjunto tiene una marca explícita `not-cross-checked-with-cne` y está separado de los resultados transcritos desde actas primarias.

## Congreso Nacional — composición parlamentaria al 1/12/2026

El módulo **Congreso Nacional** presenta la composición por bloques de ambas cámaras a partir de los listados institucionales consultados el 1 de diciembre de 2026:

- Diputados: 257 bancas, quórum de 129 y distribución de integrantes por bloque publicada por la Honorable Cámara de Diputados.
- Senado: 72 bancas, quórum de 37 y distribución de integrantes por bloque publicada por el Honorable Senado.
- Búsqueda de bloques, cantidad de bancas y proporción sobre el total de cada cámara.
- Enlaces a nóminas oficiales, datos abiertos y estadísticas de votaciones.
- Separación explícita entre bloques parlamentarios actuales y resultados electorales de 2025.

**Importante:** la composición por bloques es una fotografía temporal, no una proyección ni una atribución automática de bancas por resultado electoral. Los bloques pueden cambiar durante los mandatos. Para verificaciones posteriores se deben consultar los listados oficiales enlazados en la interfaz.

Fuentes:
- [HCDN — Diputados por bloque](https://www.hcdn.gob.ar/diputados/diputados-por-bloque.html).
- [HCDN — Nómina de diputados](https://www.hcdn.gob.ar/diputados/).
- [HCDN — Datos abiertos de bloques e integración](https://datos.hcdn.gob.ar/dataset/bloques-interbloques-integracion).
- [Senado — Senadores por bloque](https://www.senado.gob.ar/senadores/listados/agrupados-por-bloques).
- [Senado — Nómina de senadores](https://www.senado.gob.ar/senadores/listados/listaSenadoRes).
- [Decreto 335/2025](https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto).
