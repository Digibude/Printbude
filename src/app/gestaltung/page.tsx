import Link from "next/link";
import { TextPage } from "@/components/TextPage";
export const metadata = { title: "Gestaltungsservice", description: "Keine Druckdaten? Unsere Designer gestalten Visitenkarten, Flyer, Plakate und mehr. Inklusive 2 Korrekturschleifen." };
export default function P() {
  return (
    <TextPage title="Gestaltungsservice">
      <p className="text-lg">Du hast keine fertigen Druckdaten? Kein Problem. Bei Printbude sitzt die Agentur direkt neben der Druckmaschine.</p>
      <h2>So läuft es ab</h2>
      <ul>
        <li>Im Produktkonfigurator „Printbude gestaltet für mich“ wählen.</li>
        <li>Nach der Bestellung meldet sich Dein Designer und fragt Texte, Logo und Wünsche ab.</li>
        <li>Du bekommst einen Entwurf als PDF und hast zwei Korrekturschleifen inklusive.</li>
        <li>Nach Deiner Freigabe geht es direkt in die Produktion. Ohne Umwege.</li>
      </ul>
      <h2>Mehr als ein Produkt?</h2>
      <p>Für einen kompletten Auftritt sind unsere <Link href="/kategorie/pakete" className="underline">Agentur-Pakete</Link> meist günstiger. Für individuelle Projekte wie Employer Branding, Kampagnen oder Social Media sprich uns direkt an.</p>
    </TextPage>
  );
}
