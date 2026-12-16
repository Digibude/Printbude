# Übergabe: printbude Onlineshop

Stand: 16.12.2026. Dieses Dokument enthält alles, was eine neue Sitzung braucht, um nahtlos weiterzuarbeiten.

## 1. Projekt in einem Satz

printbude ist der Onlineshop für Drucksachen von digitalbude, mit eigener Produktion und Gestaltungsservice. Mechanik und Struktur sind an große Onlinedruckereien angelehnt (Konfigurator, Live-Preis, Druckdaten-Upload). Texte, Bilder und Design sind eigenständig.

- **Marke:** printbude (immer klein, in einem Wort). Der Bindestrich steht nur in der Domain.
- **Domain:** print-bude.de (Zusatzdomain bei All-Inkl, Vertrag bis 17.09.2027)
- **Betreiber im Footer:** digitalbude · Obere Schmiedgasse 26 · 90403 Nürnberg
- **Backlink:** Footer „Ein Projekt von digitalbude“ → https://digital-bude.de, auch im Footer der Erinnerungsmail

## 2. Wo der Code liegt

- **GitHub:** Digibude/Printbude, Branch **`shop-v1`** (der komplette Shop). `main` enthält nur die alte README, ein Pull Request nach main steht noch aus.
- **ZIP:** `printbude-shop-v1.zip` (gleicher Stand, ohne `.env`, Datenbank, Uploads)

Lokal starten:

```bash
git clone -b shop-v1 https://github.com/Digibude/Printbude printbude
cd printbude
cp .env.example .env        # Werte eintragen, siehe Abschnitt 6
npm install
npx prisma db push
npm run dev                 # http://localhost:3000
```

Admin: `/admin`, Passwort aus `ADMIN_PASSWORD` (der Platzhalter „bitte-aendern“ ist in Produktion gesperrt).

## 3. Technik

- Next.js 15 (App Router, TypeScript), React 19, Tailwind v4 (`@theme`)
- Prisma 6, in der Entwicklung SQLite, für Produktion auf `postgresql` umstellen
- zod v4, nodemailer, @mollie/api-client
- Beträge immer in Cent. Preise werden bei jeder Bestellung **auf dem Server neu berechnet** (Schutz gegen Manipulation).

Wichtige Ordner:

| Pfad | Inhalt |
|---|---|
| `src/catalog/` | 18 Produkte, Preis-Engine, Lieferzeit, `reorderAfterDays` pro Produkt |
| `src/lib/` | Datenbank, Mail, Auth, Bestellungen, Mollie, Speicher, Kundenkonto, Abmeldung, Brevo, Erinnerungen |
| `src/app/` | Seiten und API-Routen (Shop, Kasse, Auftrag, Admin, Konto, Erinnerungen, Cron) |
| `src/components/` | Header, Footer, Logo, Warenkorb, Konfigurator, Uploader, Produktgrafiken |
| `brevo/` | Brevo-Template `nachbestell-erinnerung.html` plus Beispiel-Payloads |
| `public/brand/` | Logo hell/dunkel, Mail-Logo, App-Icons, `icon.svg` |
| `screenshots/` | Screenshots aller Bereiche |

## 4. Was fertig und getestet ist

- **Sortiment:** Klassiker, Großformat, Textil & Werbemittel, Agentur-Pakete (18 Produkte)
- **Konfigurator:** Format, Papier, Auflage, Express, Gestaltungsservice, Live-Preis, Stückpreis mit 3 Nachkommastellen
- **Checkout:** Firmenkunden, abweichende Lieferadresse, Mollie oder Rechnung, Hinweis nach § 7 Abs. 3 UWG
- **Druckdaten:** Upload pro Auftrag (max. 100 MB), Prüfung im Admin. Freigegebene Daten lassen sich nicht mehr ersetzen.
- **Admin:** Aufträge, Status (VERSANDT setzt `shippedAt`), Datenstatus, Zahlungsstatus
- **Kundenkonto:** Login per Mail-Link (30 Min., einmalig, max. 3 pro 15 Min.). Zweistufig mit Bestätigungsseite, damit Mail-Scanner die Links nicht verbrauchen. Cookie gilt 30 Tage.
- **Nochmal bestellen:** Übernahme der Druckdaten nur für eingeloggte Besitzer bei gleichem Produkt und identischen Optionen. Die Dateien werden kopiert. War die Quelle freigegeben, startet der neue Auftrag als GEPRUEFT.
- **Nachbestell-Erinnerung über Brevo:** Der Shop entscheidet, Brevo versendet über die Transaktions-API.
  - Fällig nach `reorderAfterDays` ab Versand. Übersprungen wird, wenn der Auftrag mehr als 45 Tage überfällig ist, bereits nachbestellt wurde, der Kunde abgemeldet ist oder sich das Produkt geändert hat.
  - Mindestens 21 Tage zwischen zwei Mails, mehrere Produkte gebündelt in einer Mail
  - Ein-Klick-Abmeldung (RFC 8058), Tracking von Klick und Nachbestellung
  - Dashboard unter `/admin/erinnerungen` mit Probelauf
  - Täglicher Aufruf: `POST /api/cron/erinnerungen` mit `Authorization: Bearer CRON_SECRET` (`?dryRun=1` für einen Probelauf)
- **Marke:** Logo, Favicon, Domain print-bude.de, Backlink digitalbude

## 5. Design

| Farbe | Hex |
|---|---|
| Ink | #14110F |
| Papier | #F6F3EE |
| Magenta | #E5007D |
| Cyan | #009FE3 |
| Gelb | #FFE500 |
| Linie | #E4DFD6 |
| Grau (Text) | #6B645C |

Schriften: Bricolage Grotesque (Überschriften, Wortmarke ExtraBold) und Inter (Fließtext).
Logo: drei überlagerte Kreise in Cyan, Magenta und Gelb plus Wortmarke „printbude“. Auf Magenta-Hintergrund nur die weiße Wortmarke ohne Kreise.

## 6. Konfiguration (`.env`)

Echte Werte gehören nie in den Chat oder ins Repo.

| Variable | Zweck |
|---|---|
| `DATABASE_URL` | Datenbank |
| `NEXT_PUBLIC_SITE_URL` | produktiv `https://print-bude.de` |
| `ADMIN_PASSWORD`, `SESSION_SECRET` | Admin-Login, Signatur der Cookies |
| `UPLOAD_DIR` | Speicherort Druckdaten |
| `MOLLIE_API_KEY` | Zahlungen |
| `SMTP_*`, `MAIL_FROM`, `MAIL_ADMIN` | Systemmails (`shop@print-bude.de`, `auftraege@print-bude.de`) |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Erinnerungsmails |
| `BREVO_REMINDER_TEMPLATE_ID` | gesetzt: Brevo-Template, leer: eingebaute Mail |
| `CRON_SECRET` | Schutz des Cron-Aufrufs (mind. 16 Zeichen) |

## 7. Brevo-Stand

- **Konto:** digitalbude, kostenloser Tarif (300 Mails pro Tag)
- **Absender:** bisher nur „digitalbude“ (info@digital-bude.de)
- **Domains:** **keine authentifiziert**, auch digital-bude.de nicht. Ohne DKIM und DMARC landen die Mails bei Gmail und Yahoo leicht im Spam.
- Das Template ist fertig in `brevo/nachbestell-erinnerung.html`, aber noch nicht in Brevo angelegt.
  - Name: „Printbude · Nachbestell-Erinnerung“
  - Betreff: „Bald leer? In einem Klick nachbestellen“
  - Vorschautext: „Wir haben alles gespeichert: Produkt, Papier und Druckdaten. Ein Klick genügt.“
  - Variablen: `params.FIRSTNAME`, `params.UNSUBSCRIBE_URL`, `params.ITEMS[]` mit `name`, `quantityLabel`, `config`, `price`, `url`, `dataReady`
  - Code-Editor (HTML), **inaktiv anlegen**

## 8. Nächste Aufgabe: Mailversand einrichten (im Browser)

Passwörter und 2FA-Codes tippt der Nutzer selbst. Vor jedem Speichern zeigen, was eingetragen wird.

1. **Brevo:** Kontoname oben rechts → Absender, Domains und dedizierte IPs → Domains → Domain hinzufügen → `print-bude.de`, Einträge selbst setzen.
2. **All-Inkl KAS:** Tools → DNS-Einstellungen → print-bude.de bearbeiten → Neuen DNS-Eintrag erstellen. Brevo-Code (TXT), DKIM und DMARC eintragen. **Ins Feld Name nur den vorderen Teil** (z. B. `brevo1._domainkey`), sonst steht die Domain doppelt drin. Für DMARC zum Start `p=none`.
3. **All-Inkl KAS:** Postfächer `shop@print-bude.de` und `auftraege@print-bude.de` anlegen.
4. **Brevo:** Authentifizieren, dann den Absender „Printbude <shop@print-bude.de>“ anlegen.
5. Dasselbe für **digital-bude.de** (Domain authentifizieren).
6. **Brevo-Template** wie in Abschnitt 7 anlegen, inaktiv. Vorschau mit vollen, leeren und fehlenden Parametern prüfen. Testversand und Aktivieren nur nach ausdrücklichem Ja.
7. `BREVO_REMINDER_TEMPLATE_ID` in der `.env` setzen.

## 9. Offen bis zum Start (nach Priorität)

1. **Echte Preise:** Die aktuellen sind Platzhalter. Die Zahlen kommen aus der Produktion (Einkauf, Maschinenkosten, Marge). Idee: Kalkulationstabelle, die Werte danach in `src/catalog/products.ts` übernehmen.
2. **Rechtstexte:** Impressum, AGB, Datenschutz und Widerruf sind Platzhalter. Generator mit Abmahnschutz nehmen (IT-Recht Kanzlei oder Händlerbund).
3. **Mailversand:** Abschnitt 8.
4. **Hosting:** Server (Vercel oder eigener), Postgres, S3 für Druckdaten, täglicher Cron-Aufruf, DNS von print-bude.de auf den Server.
5. **Mollie live:** Konto verifizieren, Live-Schlüssel eintragen.
6. **Rechnungen als PDF:** fehlen noch, sind ab der ersten Bestellung nötig.
7. **Produktfotos:** echte Fotos statt der gezeichneten Grafiken, zuerst für die 6 meistverkauften Produkte.
8. **Pull Request** von `shop-v1` nach `main`.
9. **Referenzseite auf digital-bude.de:** „Printbude: Onlineshop mit eigener Druckproduktion“, mit Link auf print-bude.de.

## 10. Arbeitsregeln

- Antworten auf Deutsch, direkt, mit Begründung und nächstem Schritt.
- Deutsche Texte: Du, Dich und Dein großschreiben. Das Wort „Haltung“ nicht verwenden. Keine Gedankenstriche als Bindestrich-Ersatz. Emojis sparsam.
- Kundentexte folgen der Marke printbude, nicht dem Chat-Ton.
- Keine Zugangsdaten in den Chat, in Dateien oder ins Repo. `.env` ist in `.gitignore`.
- In Brevo alles zuerst als Entwurf oder inaktiv anlegen. Versand und Aktivieren nur nach Ja.
- Committen auf `shop-v1`, nicht direkt auf `main`.
