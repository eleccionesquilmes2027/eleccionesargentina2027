# Elecciones Argentina 2027 — Versión 1.0

Plataforma independiente para consultar qué se vota en 2027, simular escenarios por distrito y a escala nacional, y explorar resultados históricos.

## Recorrido principal

1. **Mi distrito:** selección de provincia o CABA, cargos y calendario electoral.
2. **Simulador 2027:** escenario por distrito con base legislativa 2025 editable, altas/bajas de fuerzas y cálculo de bancas.
3. **Simulación nacional:** edición de escenarios en los 24 distritos, proyección de Diputados, Senado y Presidencia.
4. **Resultados históricos:** elecciones 2023 y 2025, mapas, totales nacionales y detalle distrital disponible.
5. **Actualidad:** titulares recientes de Google News RSS, con medio, fecha y enlace a la publicación original.
6. **Instituciones:** composición parlamentaria y autoridades nacionales.

## Fuentes y validación

- Las actas de escrutinio definitivo de la CNE se identifican como fuentes primarias.
- Las transcripciones validadas, las que requieren revisión y las cifras secundarias se mantienen separadas.
- Las cifras secundarias (Wikipedia, consultas del PJN o publicaciones periodísticas) se identifican por su fuente específica y no se presentan como actas oficiales.
- Los exploradores legislativos 2023 y 2025 consultan las tablas distritales de Wikipedia mediante su API pública, separadas de las actas oficiales. La disponibilidad depende de Wikipedia y el contenido puede cambiar.
- Los titulares de Google News se consultan desde su feed RSS a través de un proxy público de lectura. La disponibilidad depende de ambos servicios. Si el feed no responde, se ofrece el enlace directo a Google News.
- Las simulaciones son hipótesis editables, no pronósticos ni resultados oficiales.

## Límites importantes

- El resultado nacional de la simulación muestra las bancas en renovación. La composición final del Congreso requiere integrar los mandatos que continúan y la adscripción parlamentaria de cada legislador.
- La comparación de bancas contra 2023 se calcula solo cuando el nombre de la fuerza coincide exactamente; no se presumen equivalencias entre alianzas.
- El archivo histórico enlaza elecciones nacionales de distintos años a Wikipedia. La incorporación estructurada de todos esos procesos es progresiva.
- Los calendarios provinciales pueden diferir de la fecha nacional. Una fecha prevista o anunciada no se presenta como convocatoria formal si no existe decreto o norma publicada.

## Tecnología

- Next.js 15, React 19 y TypeScript.
- Exportación estática para Firebase Hosting.
- Cartografía provincial amCharts con atribución y licencia preservadas.
- Navegación con historial del navegador, enlaces por sección y controles internos de Volver/Inicio.

## Desarrollo

Requisitos: Node.js 20.9 o superior y npm.

```bash
npm install
npm run dev
npm run build
```

La publicación productiva se realiza mediante GitHub Actions y Firebase Hosting al integrar cambios en `main`.
