// Transaktionaler Versand über die Brevo API (v3).
// Ohne BREVO_API_KEY wird nur geloggt, damit lokal alles testbar bleibt.

const base = () => process.env.BREVO_API_BASE || "https://api.brevo.com/v3";

export const brevoEnabled = () => !!process.env.BREVO_API_KEY;

export type BrevoMail = {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  params: Record<string, unknown>;
  tags?: string[];
  headers?: Record<string, string>;
};

export async function sendBrevo(mail: BrevoMail): Promise<{ ok: true; messageId?: string } | { ok: false; error: string }> {
  if (!brevoEnabled()) {
    console.log(`[brevo:dev] an ${mail.to.email} | ${mail.subject}\n${mail.text}\n`);
    return { ok: true, messageId: "dev" };
  }
  const templateId = Number(process.env.BREVO_REMINDER_TEMPLATE_ID || 0);
  const body = {
    // Mit Template: Absender und Betreff kommen aus Brevo (dort gepflegt und verifiziert)
    ...(templateId ? {} : { sender: { email: process.env.BREVO_SENDER_EMAIL || "shop@print-bude.de", name: process.env.BREVO_SENDER_NAME || "Printbude" } }),
    to: [mail.to],
    tags: mail.tags,
    headers: mail.headers,
    params: mail.params,
    // Mit Template-ID pflegt das Team Text und Design in Brevo, sonst eingebautes HTML
    ...(templateId ? { templateId } : { subject: mail.subject, htmlContent: mail.html, textContent: mail.text }),
  };
  try {
    const res = await fetch(`${base()}/smtp/email`, {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY!, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: `Brevo ${res.status}: ${data.message || data.code || "unbekannt"}` };
    return { ok: true, messageId: data.messageId };
  } catch (e) {
    return { ok: false, error: `Brevo nicht erreichbar: ${(e as Error).message}` };
  }
}
