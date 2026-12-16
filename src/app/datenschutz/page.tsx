import { LegalPlaceholder, TextPage } from "@/components/TextPage";
export const metadata = { title: "Datenschutz" };
export default function P() {
  return <TextPage title="Datenschutzerklärung"><LegalPlaceholder what="Datenschutzerklärung (DSGVO)" />
    <p>Zu berücksichtigen: Hosting-Anbieter, Bestellabwicklung, Speicherung hochgeladener Druckdaten, Zahlungsdienstleister Mollie, E-Mail-Versand, Versanddienstleister. Aktuell setzt der Shop keine Tracking-Cookies.</p>
  </TextPage>;
}
