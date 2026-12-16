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
