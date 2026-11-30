# Installazione

## Requisiti

- Node.js 20 o superiore
- npm
- Progetto Supabase con PostgreSQL

## Configurazione locale

```bash
npm install
cp .env.example .env.local
```

Completa `.env.local` con:

```env
DATABASE_URL=postgresql://...
BETTER_AUTH_SECRET=un-segreto-lungo-e-casuale
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000
STAFF_EMAIL=staff@mypoolquote.local
STAFF_PASSWORD=una-password-di-sviluppo
STAFF_NAME=MYPOOL Staff
```

Non usare la password PostgreSQL come password staff.

## Database e utente iniziale

```bash
npm run check:env
npm run db:push
npm run seed:organization
npm run seed:catalog
npm run seed:staff
```

`seed:organization` crea `org-default` e associa i dati esistenti.
`seed:staff` crea l'utente indicato da `STAFF_EMAIL`. Per ricrearlo:

Per creare un professionista demo associato a questa organizzazione:

```bash
PROFESSIONAL_EMAIL=professional@mypoolquote.local \
PROFESSIONAL_PASSWORD='scegli-una-password-sicura' \
npm run seed:professional
```

Per creare i due professionisti demo, uno LITE e uno PRO:

```bash
npm run db:push
npm run seed:editions
```

Usano `LITE_EMAIL` / `LITE_PASSWORD` e `PRO_EMAIL` / `PRO_PASSWORD` in `.env.local`.
Ognuno ha la propria organizzazione (`org-lite` e `org-pro`) e il wizard resta
fisso su quel piano. Lo staff può ancora passare tra PRO e LITE.

```bash
npm run reset:staff
npm run seed:staff
```

Per verificare l'isolamento tra organizzazioni:

```bash
npm run test:multiuser
```

Per creare utenti di prova per le edizioni LITE e PRO:

```bash
LITE_PASSWORD='scegli-una-password-sicura' \
PRO_PASSWORD='scegli-un-altra-password-sicura' \
npm run seed:editions
```

Non salvare queste password in Git o nella documentazione pubblica.

## Sviluppo

```bash
npm run dev -- --hostname 0.0.0.0
```

Apri `/login`. Se compaiono errori 404 dei chunk, ferma Next.js, elimina
`.next` e riavvia.
