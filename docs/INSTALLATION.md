# Instalación

## Requisitos

- Node.js 20 o superior
- npm
- Proyecto Supabase con PostgreSQL

## Configuración local

```bash
npm install
cp .env.example .env.local
```

Completa estas variables:

```env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=un-secreto-largo-y-aleatorio
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000
STAFF_EMAIL=staff@mypoolquote.local
STAFF_PASSWORD=una-clave-de-desarrollo
STAFF_NAME=MYPOOL Staff
```

No uses la contraseña de PostgreSQL como contraseña de staff.

## Base de datos y usuario inicial

```bash
npm run check:env
npm run db:push
npm run seed:organization
npm run seed:staff
```

`seed:organization` crea la organización inicial `org-default` y asocia los datos
existentes. El comando `seed:staff` crea el usuario indicado por `STAFF_EMAIL`.
Para crear un profesional de prueba asociado a esa organización:

```bash
PROFESSIONAL_EMAIL=professional@mypoolquote.local \
PROFESSIONAL_PASSWORD='elige-una-password-segura' \
npm run seed:professional
```
Para crear los dos profesionales de demostración, uno LITE y otro PRO:

```bash
npm run db:push
npm run seed:editions
```

Usan `LITE_EMAIL` / `LITE_PASSWORD` y `PRO_EMAIL` / `PRO_PASSWORD` de `.env.local`.
Cada uno tiene su organización (`org-lite` y `org-pro`) y el asistente queda fijo
en ese plan. Staff sigue pudiendo cambiar entre PRO y LITE.

Si hay que recrearlo:

```bash
npm run reset:staff
npm run seed:staff
```

Para comprobar el aislamiento entre organizaciones:

```bash
npm run test:multiuser
```

Para crear usuarios de prueba de las ediciones LITE y PRO:

```bash
LITE_PASSWORD='elige-una-password-segura' \
PRO_PASSWORD='elige-otra-password-segura' \
npm run seed:editions
```

No guardes estas contraseñas en Git ni las compartas en documentación pública.

## Desarrollo

```bash
npm run dev -- --hostname 0.0.0.0
```

Abre `/login`. Si el navegador muestra chunks 404 después de reiniciar Turbopack, detén el servidor, elimina `.next`, y vuelve a arrancar.
