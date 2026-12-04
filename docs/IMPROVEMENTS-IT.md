# Miglioramenti

## Versione Demo

La versione visibile attuale è `Demo V1.0.6`. Ogni nuova feature deve
incrementare la versione patch. Aggiorna `lib/app-version.ts` per mantenere
coerenti badge, metadati e PWA.

## Prima della produzione

1. [x] Automatizzare i test di calcolo, login, autorizzazione e persistenza.
2. [x] Aggiungere pagine di errore e logging strutturato.
3. [x] Verificare rate limiting, CSRF, origini affidabili e cookie HTTPS.
4. [x] Validare lato server gli input e i limiti numerici.
5. [x] Aggiungere CI con lint, typecheck, build e migrazione su database di test.
6. [x] Aggiungere test di integrazione Supabase per connessione, schema,
   autenticazione e persistenza.

## Ciclo completato

1. [x] Modifica e dettaglio dei preventivi salvati.
2. [x] Ricerca, filtri, paginazione e stati nel dashboard.
3. [x] Pannello staff per catalogo e prezzi.
4. [x] Storico e audit della creazione e modifica dei preventivi.
5. [x] Esportazione PDF con logo, numerazione e dati fiscali.
6. [x] Seed idempotente e gestione dei modelli piscina.
7. [x] Separazione di telefono ed email del cliente finale.
8. [x] Hub staff di amministrazione.

## Backlog prioritario

### P0 — Fondazione multiutente

1. [x] Definire i ruoli `staff`, `professional` e `customer`.
2. [x] Dividere il modulo preventivo in passi per l'uso mobile.
3. [x] Rendere affidabile il salvataggio del preventivo.
4. [x] Aggiungere la schermata di caricamento.
5. [x] Aggiungere isolamento tramite `organizationId` a utenti, clienti,
   preventivi, catalogo ed eventi.
6. [x] Applicare autorizzazione server-side per separare le organizzazioni.
7. [x] Aggiungere test con due organizzazioni (`npm run test:multiuser`).

### P1 — Prodotto per professionisti

1. [x] Creare onboarding e profilo professionale: azienda, dati fiscali, logo e
   configurazione dei preventivi.
2. Permettere la gestione dei clienti e dei preventivi.
3. Permettere cataloghi, prezzi e modelli propri.
4. [x] Usare i dati fiscali e il marchio del professionista nel PDF.
5. [x] Aggiungere dashboard professionale con stati, ricerca e storico.

### P2 — Accesso del cliente finale

1. Collegare i clienti finali a un professionista.
2. Creare link sicuri per visualizzare solo i preventivi collegati.
3. Aggiungere invio, visualizzazione, accettazione e rifiuto.
4. Aggiungere notifiche email.

### P3 — Commercializzazione e operatività

1. [x] Aggiungere localizzazione completa in italiano, spagnolo e inglese,
   con italiano iniziale e preferenza persistente tramite cookie.
2. Aggiungere piani, limiti e abbonamenti.
3. Aggiungere monitoring, backup verificati e preview deployment.
4. [x] Aggiungere la guida italiana per installazione e test della PWA.
5. [x] Rilevare le nuove versioni della PWA e permettere l'aggiornamento
   confermato dall'utente senza interrompere il wizard con modifiche non salvate.
6. [x] Render visivo su richiesta in modalità PRO, nei passi «Piscina» e
   «Revisione»: placeholder, loader, immagine del catalogo con etichetta e avviso
   se cambiano tipologia, misure, modello o membrana. `Demo V1.0.4`.
7. Sostituire l'immagine di catalogo con un provider reale e inserire il render
   nel PDF.

### P1.5 — Onboarding professionale implementato

Il professionista associato a un'organizzazione può completare e modificare il
profilo in `/professional/onboarding` e `/professional/profile`. I dati
obbligatori sono validati lato server e vengono usati nel PDF: ragione sociale,
Partita IVA, indirizzo, contatti, prefisso, piè di pagina e URL del logo.
La migrazione sicura si applica con `npm run db:push`.

L'applicazione offre un selettore `IT/ES/EN` nelle schermate principali. La scelta
viene salvata nel cookie `mypoolquote-locale`; l'italiano è la lingua iniziale e
anche il fallback.

## Attività ancora da completare

1. **Gestione dei clienti finali**: permettere al professionista di creare,
   modificare, collegare e consultare clienti e preventivi.
2. **Catalogo per organizzazione**: permettere a ogni professionista di gestire
   modelli, prezzi e template senza modificare altre organizzazioni.
3. **Accesso del cliente finale**: link sicuri, visualizzazione, invio,
   accettazione/rifiuto e notifiche email.
4. **Render di produzione**: sostituire l'immagine del catalogo con un provider
   reale e inserire il render nel PDF.
5. **Operatività in produzione**: monitoring, backup verificati, limiti d'uso,
   piani e abbonamenti.

Completato in `Demo V1.0.7`:

- Menu utente accessibile con profilo, ruolo, piano, logout e selettore della
  lingua `IT/ES/EN`.
- Preferenze del tema PRO con modalità chiara/scura e colore del marchio
  persistente sul dispositivo. Gli account LITE vedono la funzione come
  esclusiva PRO.

Per preparare utenti delle edizioni in un ambiente di test usare
`npm run seed:editions`, impostando `LITE_PASSWORD` e `PRO_PASSWORD` senza
salvare le password nel repository.

## Note operative

- Per una base esistente eseguire `npm run db:push` e
  `npm run seed:organization`.
- La PWA si installa dal percorso `/install` usando HTTPS.
