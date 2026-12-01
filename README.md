# ARGENTINA 2027 — Boceto integral 0.2.0

Prototipo responsive con navegación por los módulos de panorama, actualidad, mapa político, elecciones, histórico electoral, simulador, comparador, Congreso, partidos y alianzas, gobiernos, economía y fiscal, encuestas, análisis con IA, fuentes y administración.

## Funciona
- Navegación entre módulos.
- Simulador con porcentajes editables y asignación ilustrativa D’Hondt.
- Guardado local de escenarios y exportación JSON.
- Selector de jurisdicciones y filtros básicos.
- Estructura de fichas, tablas y paneles por módulo.

## Limitaciones
No incluye datos oficiales ni conexión real a Firebase. Los valores del simulador son ficticios. El cálculo D’Hondt es genérico y no implementa aún la normativa electoral completa por distrito. El panel de administración y el centro de IA son estructuras visuales, no servicios operativos.

## Ejecutar
Requiere Node.js 20.9+.
```bash
npm install
npm run dev
```
Abrir http://localhost:3000.

## Publicación
La base incluye configuración inicial de Firebase Hosting estático. Para publicar se necesita crear/vincular un proyecto Firebase propio, configurar `.env.local`, revisar reglas de Firestore y ejecutar `firebase deploy --only hosting`. No activar facturación sin revisar límites y costes.
