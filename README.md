# Printbude Onlineshop

Onlinedruckerei mit eigener Produktion und Gestaltungsservice. Next.js 15, Prisma, Tailwind.

## Start (lokal)
    npm install
    cp .env.example .env      # Werte anpassen, v. a. ADMIN_PASSWORD und SESSION_SECRET
    npx prisma db push
    npm run dev               # http://localhost:3000, Admin unter /admin

## Wo was liegt
- `src/catalog/products.ts`  Sortiment, Optionen, PREISE (Platzhalter, mit eigener Kalkulation ersetzen)
- `src/catalog/pricing.ts`   Preisformel, Versand, MwSt., Lieferdatum
- `src/app/api/orders`       Bestellung (Preise werden serverseitig neu berechnet)
- `src/app/api/upload`       Druckdaten-Upload (lokal in ./uploads)
- `src/app/admin`            Produktions-Backend: Datencheck, Status, Zahlstatus

## Produktivbetrieb
- Datenbank: in `prisma/schema.prisma` provider auf `postgresql`, DATABASE_URL setzen
- Online-Zahlung: MOLLIE_API_KEY setzen (Webhook: /api/mollie/webhook)
- E-Mail: SMTP_* setzen, sonst landen Mails im Server-Log
- Rechtstexte (Impressum, AGB, Datenschutz, Widerruf) sind Platzhalter!

## Kundenkonto & Nachbestellung
- Login per Magic Link (`/konto/anmelden`), kein Passwort. Link 30 Min. gültig, einmalig, max. 3 Links / 15 Min.
- Aufträge werden über die E-Mail verknüpft: frühere Gastbestellungen erscheinen automatisch im Konto.
- "Nochmal bestellen" übernimmt Konfiguration und Druckdaten. Bereits geprüfte Daten überspringen den Datencheck.
- Datenübernahme nur, wenn: Kunde eingeloggt, Ursprungsauftrag gehört ihm, Produkt und Optionen identisch.
- Preise werden immer zum aktuellen Stand berechnet (Konto zeigt "damals / heute").

## Nachbestell-Erinnerungen (Brevo)
- Der Shop entscheidet, Brevo versendet (transaktionale API). Rhythmus pro Produkt: `reorderAfterDays` in products.ts, Start ab Versanddatum.
- Täglich aufrufen: `curl -H "Authorization: Bearer $CRON_SECRET" https://DOMAIN/api/cron/erinnerungen` (Probelauf: `?dryRun=1`)
- Regeln: max. 45 Tage überfällig, nicht wenn schon nachbestellt oder abgemeldet, mind. 21 Tage Abstand, mehrere Produkte = 1 Mail.
- Rechtsgrundlage § 7 Abs. 3 UWG: Hinweis an der Kasse + Abmeldelink in jeder Mail + One-Click-Abmeldung (RFC 8058).
- Env: BREVO_API_KEY, BREVO_SENDER_EMAIL/NAME, optional BREVO_REMINDER_TEMPLATE_ID (Params: FIRSTNAME, ITEMS[], UNSUBSCRIBE_URL), CRON_SECRET.
- Dashboard: /admin/erinnerungen

### Brevo-Template (Code-Editor)
- HTML: `brevo/nachbestell-erinnerung.html`, Beispieldaten: `brevo/beispiel-payload.json` (und `-leer.json` für den Testversand ohne Daten)
- Variablen: FIRSTNAME, UNSUBSCRIBE_URL, ITEMS[] { name, quantityLabel, config, price, url, dataReady }
- Abmeldung bewusst über den Shop-Link (UNSUBSCRIBE_URL), nicht über {{ unsubscribe }}: nur so kennt der Shop die Abmeldung.
- Mit BREVO_REMINDER_TEMPLATE_ID gesetzt kommen Absender und Betreff aus dem Template.
