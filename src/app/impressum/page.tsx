import { LegalPlaceholder, TextPage } from "@/components/TextPage";
export const metadata = { title: "Impressum" };
export default function P() {
  return <TextPage title="Impressum"><LegalPlaceholder what="Impressum nach § 5 DDG" /><p>Printbude<br />[Rechtsform, Anschrift]<br />[Vertretungsberechtigte Person]<br />[Registergericht, Registernummer]<br />USt-IdNr.: [ ]<br />E-Mail: [ ] · Telefon: [ ]</p></TextPage>;
}
