# Mejoras pendientes

## Versionado Demo

La versión visible actual es `Demo V1.0.6`. Cada nueva feature debe incrementar
la versión patch. Actualiza `lib/app-version.ts` para que el
badge, los metadatos y la PWA mantengan una versión coherente.

## Antes de producción

1. [x] Automatizar tests de cálculo, login, autorización y persistencia (`npm run test:quote` y `npm run test:integration`).
2. [x] Añadir páginas de error y logging estructurado.
3. [x] Revisar rate limiting, CSRF, orígenes confiables y cookies HTTPS.
4. [x] Añadir validación server-side de todos los inputs y límites numéricos.
5. [x] Añadir CI con lint, typecheck, build y migración en una base de prueba (requiere configurar `TEST_DATABASE_URL` en GitHub).
6. [x] Añadir pruebas específicas de integración con Supabase: conexión, esquema, autenticación y persistencia (`npm run test:supabase`).

## Próximo ciclo

1. [x] Edición y detalle de presupuestos guardados (`/quotes/[id]` y `/quotes/new?edit=...`).
2. [x] Búsqueda, filtros, paginación y estados del presupuesto en el dashboard.
3. [x] Panel staff de administración de catálogo y precios (`/admin/catalog`).
4. [x] Historial/auditoría de creación y actualización de presupuestos.
5. [x] Exportación de PDF con logo, numeración y datos fiscales del presupuesto.
6. [x] Seed idempotente y administración staff de modelos de piscinas (`npm run seed:catalog` y `/admin/catalog/models`).
7. [x] Separación de teléfono y email del cliente final en el presupuesto.
8. [x] Hub staff de administración (`/admin`) para catálogo y futuras gestiones.

## Backlog futuro priorizado

Las tareas están ordenadas por dependencia e importancia comercial. El rol `professional`
debe implementarse antes que `customer`, porque será el usuario principal de pago de la
aplicación.

### P0 — Fundación multiusuario

1. [x] Definir los roles `staff`, `professional` y `customer`, con permisos separados
   y flujos básicos de gestión, creación y lectura.
2. [x] Dividir el formulario de presupuesto en pasos, priorizando la experiencia móvil.
3. [x] Hacer fiable el guardado del presupuesto, con feedback, navegación al detalle y
   prevención de pérdida accidental de datos.
4. [x] Añadir pantalla de carga entre login y aplicación.
5. [x] Añadir aislamiento de datos por profesional/organización (`organizationId`) en
   usuarios, clientes, presupuestos, catálogo y eventos. Se creó `organizations`, se
   conservaron los datos actuales en `org-default` y se añadió `npm run seed:organization`.
6. [x] Aplicar autorización server-side para impedir que un profesional vea o modifique
   datos de otra organización. Staff mantiene acceso global; customer solo puede leer
   presupuestos vinculados a sus clientes.
7. [x] Añadir tests de autorización y aislamiento entre dos profesionales
   (`npm run test:multiuser`).


### P1 — Producto para profesionales

5. [x] Crear onboarding y perfil profesional: empresa, datos fiscales, logo y configuración de
   presupuestos.
6. Permitir que cada profesional gestione sus clientes y sus presupuestos.
7. Permitir catálogo, precios y plantillas propias por profesional.
8. [x] Adaptar el PDF para utilizar los datos fiscales y la marca del profesional.
9. [x] Añadir dashboard profesional con estados, búsqueda, filtros e historial.

### P2 — Acceso del cliente final

10. Vincular clientes finales con un profesional.
11. Crear enlaces seguros para que el cliente consulte únicamente sus presupuestos.
12. Añadir seguimiento de envío, visualización, aceptación o rechazo del presupuesto.
13. Añadir notificaciones por email para el flujo de aceptación.

### P3 — Comercialización y operación

14. [x] Añadir localización en italiano (`it`), español (`es`) e inglés (`en`), con italiano
    como idioma inicial y preferencia persistente por cookie.
15. Añadir planes, límites de uso y suscripciones para profesionales.
16. Añadir monitoring, backups verificados y preview deployments.
17. [x] Añadir guía italiana de instalación y prueba de la PWA (`/install` y
   `docs/TEST-IT.md`).
18. [x] Detectar nuevas versiones de la PWA y permitir la actualización confirmada
   por el usuario sin interrumpir el wizard con cambios sin guardar.
19. [x] Render visual bajo demanda en modo PRO, en los pasos «Piscina» y
   «Revisión»: placeholder, loader, imagen del catálogo con etiqueta y aviso si
   cambian tipo, medidas, modelo o membrana. `Demo V1.0.4`.
20. Sustituir la imagen de catálogo por un proveedor de imágenes real e incluir
   el render en el PDF.

### P1.5 — Onboarding profesional implementado

El profesional asociado a una organización puede completar y modificar su perfil en
`/professional/onboarding` y `/professional/profile`. Los datos obligatorios se
validan en servidor y se incorporan al PDF: razón social, NIF/Partita IVA,
dirección, contacto, prefijo, pie de página y URL del logo. La migración segura se
aplica con `npm run db:push`.

La aplicación ofrece selector de idioma `IT/ES/EN` en todas las rutas principales.
La elección se conserva en la cookie `mypoolquote-locale`; italiano es el idioma
inicial y también el fallback.

## Pendientes priorizados

1. **Gestión de clientes finales**: permitir al profesional crear, editar, vincular
   y consultar sus clientes y sus presupuestos.
2. **Catálogo por organización**: permitir que cada profesional gestione sus
   modelos, precios y plantillas sin afectar a otras organizaciones.
3. **Acceso del cliente final**: enlaces seguros, visualización, envío,
   aceptación/rechazo y notificaciones por email.
4. **Render de producción**: sustituir la imagen de catálogo por un proveedor
   real y añadir el render al PDF.
5. **Operación en producción**: monitoring, backups verificados, límites de uso,
   planes y suscripciones.

Completado en `Demo V1.0.7`:

- Menú de usuario accesible con perfil, rol, plan, cierre de sesión y selector
  de idioma `IT/ES/EN`.
- Preferencias de tema PRO con modo claro/oscuro y color de marca persistente
  en el dispositivo. Las cuentas LITE conservan el acceso, pero ven la función
  como exclusiva de PRO.

Para preparar usuarios de edición en un entorno de prueba se puede usar
`npm run seed:editions`, configurando `LITE_PASSWORD` y `PRO_PASSWORD` sin
guardar esas contraseñas en el repositorio.

## Incidencias resueltas

- Desactivado Turbopack en desarrollo para evitar errores de chunks SSR y del React Client Manifest.
- Documentado el reinicio limpio de Next.js eliminando `.next` cuando quedan artefactos obsoletos.
- Verificado el build de producción, el typecheck y el test de cálculo de presupuestos.
- La base multiusuario requiere ejecutar `npm run db:push` y después
  `npm run seed:organization` en cada entorno existente.
