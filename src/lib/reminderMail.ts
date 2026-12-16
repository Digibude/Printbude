import { euro } from "@/catalog/pricing";

export type ReminderLine = { name: string; quantity: number; config: string; priceNow: number; url: string; dataReady: boolean };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function reminderSubject(lines: ReminderLine[]) {
  return lines.length === 1
    ? `Zeit für neue ${lines[0].name}?`
    : `Zeit zum Nachbestellen? ${lines.map((l) => l.name).join(", ")}`;
}

export function reminderHtml(firstName: string, lines: ReminderLine[], unsubscribeUrl: string) {
  const rows = lines.map((l) => `
    <tr><td style="padding:20px 0;border-top:1px solid #e4dfd6">
      <p style="margin:0;font:700 18px/1.3 Arial,sans-serif;color:#14110f">${l.quantity > 1 ? l.quantity.toLocaleString("de-DE") + " × " : ""}${esc(l.name)}</p>
      <p style="margin:6px 0 0;font:13px/1.5 Arial,sans-serif;color:#6b645c">${esc(l.config)}</p>
      ${l.dataReady ? `<p style="margin:6px 0 0;font:13px/1.5 Arial,sans-serif;color:#1f7a3a">✓ Deine geprüften Druckdaten liegen bereit</p>` : ""}
      <p style="margin:10px 0 0;font:13px/1.5 Arial,sans-serif;color:#14110f">Heute: <b>${euro(l.priceNow)}</b> netto</p>
      <a href="${l.url}" style="display:inline-block;margin-top:14px;background:#e5007d;color:#ffffff;text-decoration:none;font:700 15px Arial,sans-serif;padding:12px 22px;border-radius:999px">Mit einem Klick nachbestellen</a>
    </td></tr>`).join("");
  return `<!DOCTYPE html><html lang="de"><body style="margin:0;background:#f6f3ee">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f3ee"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:16px">
<tr><td style="padding:28px 32px 8px"><p style="margin:0;font:800 22px Arial,sans-serif;color:#14110f">printbude</p></td></tr>
<tr><td style="padding:8px 32px 0">
  <p style="margin:0;font:800 28px/1.15 Arial,sans-serif;color:#14110f">Hallo ${esc(firstName)}, ${lines.length === 1 ? "bald leer?" : "Zeit für Nachschub?"}</p>
  <p style="margin:12px 0 0;font:15px/1.6 Arial,sans-serif;color:#14110f">Deine letzte Bestellung ist eine Weile her. Falls der Vorrat zur Neige geht: Wir haben alles gespeichert. Ein Klick, und es geht ${lines.some((l) => l.dataReady) ? "ohne neuen Datencheck direkt in die Produktion" : "in die Produktion"}.</p>
</td></tr>
<tr><td style="padding:12px 32px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:8px 32px 28px"><p style="margin:0;font:13px/1.6 Arial,sans-serif;color:#6b645c">Etwas ändern? Menge, Papier oder Gestaltung passt Du einfach im Warenkorb an. Fragen? Antworte einfach auf diese Mail.</p></td></tr>
</table>
<p style="margin:18px 0 0;font:12px/1.6 Arial,sans-serif;color:#6b645c;max-width:560px">Du bekommst diese Mail, weil Du bei Printbude bestellt hast. Keine Erinnerungen mehr? <a href="${unsubscribeUrl}" style="color:#6b645c">Hier abmelden</a>.<br><a href="https://digital-bude.de" style="color:#6b645c;text-decoration:underline">digitalbude</a> · Obere Schmiedgasse 26 · 90403 Nürnberg</p>
</td></tr></table></body></html>`;
}

export function reminderText(firstName: string, lines: ReminderLine[], unsubscribeUrl: string) {
  return `Hallo ${firstName},\n\nDeine letzte Bestellung ist eine Weile her. Falls der Vorrat zur Neige geht, kannst Du mit einem Klick nachbestellen:\n\n${lines
    .map((l) => `• ${l.quantity > 1 ? l.quantity + " × " : ""}${l.name} (heute ${euro(l.priceNow)} netto)${l.dataReady ? ", Druckdaten liegen bereit" : ""}\n  ${l.url}`)
    .join("\n\n")}\n\nDein Printbude-Team\n\nKeine Erinnerungen mehr: ${unsubscribeUrl}`;
}
