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
