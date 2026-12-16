import { LegalPlaceholder, TextPage } from "@/components/TextPage";
export const metadata = { title: "AGB" };
export default function P() {
  return <TextPage title="Allgemeine Geschäftsbedingungen"><LegalPlaceholder what="AGB für Druckerzeugnisse (B2B und B2C)" />
    <p>Druckerei-spezifische Punkte, die in die AGB gehören: Farbabweichungen im Rahmen der Toleranz, Mehr- und Minderlieferungen, Verantwortung für Druckdaten, Ausschluss des Widerrufs bei individuell angefertigten Waren, Freigabe von Gestaltungsentwürfen, Eigentumsvorbehalt.</p>
  </TextPage>;
}
