import { TextPage } from "@/components/TextPage";
export const metadata = { title: "Druckdaten-Leitfaden", description: "So legst Du Druckdaten richtig an: Beschnitt, Auflösung, Farbmodus und Schriften." };
export default function P() {
  return (
    <TextPage title="Druckdaten-Leitfaden">
      <p className="text-lg">Jede Datei wird bei uns kostenlos von einem Menschen geprüft. Mit diesen Punkten klappt es auf Anhieb:</p>
      <h2>Die 6 wichtigsten Regeln</h2>
      <ul>
        <li><b>Format:</b> PDF/X-3 oder PDF/X-4. Eine Seite pro Druckseite.</li>
        <li><b>Beschnitt:</b> 2 mm umlaufend bei Drucksachen, 1 cm bei Bannern. Hintergründe bis in den Beschnitt ziehen.</li>
        <li><b>Sicherheitsabstand:</b> Texte und Logos mindestens 3 mm vom Endformat entfernt.</li>
        <li><b>Farbmodus:</b> CMYK, Profil ISO Coated v2 (ECI) oder PSO Coated v3. Kein RGB.</li>
        <li><b>Auflösung:</b> mindestens 300 dpi in Endgröße, bei Großformat 100 bis 150 dpi.</li>
        <li><b>Schriften:</b> eingebettet oder in Pfade umgewandelt.</li>
      </ul>
      <h2>Was passiert, wenn etwas nicht passt?</h2>
      <p>Wir melden uns per E-Mail mit einer konkreten Beschreibung. Du lädst die korrigierte Datei einfach über Deinen Auftragslink hoch. Gedruckt wird erst, wenn alles stimmt.</p>
    </TextPage>
  );
}
