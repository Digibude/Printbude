import nodemailer from "nodemailer";

const configured = !!process.env.SMTP_HOST;
const transport = configured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

export async function sendMail(to: string, subject: string, text: string) {
  if (!transport) {
    console.log(`[mail:dev] an ${to} | ${subject}\n${text}\n`);
    return;
  }
  try {
    await transport.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
  } catch (e) {
    // Bestellung darf nie an einem Mailfehler scheitern
    console.error("[mail] Versand fehlgeschlagen", e);
  }
}
