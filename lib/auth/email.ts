import { Resend } from "resend";
import nodemailer from "nodemailer";

const htmlEscape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const messageHtml = (title: string, url: string) => `<div style="font-family:Arial,sans-serif;color:#17243b;max-width:560px;margin:auto"><p style="color:#c1272d;letter-spacing:2px;font-size:12px">WHO’S WHO PAKISTAN</p><h1 style="font-family:Georgia,serif;color:#08296c;font-weight:normal">${htmlEscape(title)}</h1><p>Use the secure link below to continue. If you did not request this, you can ignore this email.</p><p><a href="${htmlEscape(url)}" style="display:inline-block;background:#c1272d;color:#fff;padding:14px 20px;text-decoration:none">Continue securely</a></p><p style="color:#68758a;font-size:12px">This link is private and time limited.</p></div>`;

export async function sendAuthEmail(to: string, subject: string, url: string, title: string) {
  const from = process.env.AUTH_EMAIL_FROM;
  const provider = process.env.EMAIL_PROVIDER || (process.env.RESEND_API_KEY ? "resend" : "smtp");
  if (!from) throw new Error("AUTH_EMAIL_FROM is not configured.");
  const html = messageHtml(title, url);
  if (provider === "smtp") {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) {
      if (process.env.NODE_ENV === "development") { console.info(`[auth email preview: ${subject}] Configure SMTP to deliver account links.`); return; }
      throw new Error("SMTP email delivery is not configured.");
    }
    const transport = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: process.env.SMTP_SECURE === "true", auth: { user: SMTP_USER, pass: SMTP_PASSWORD } });
    await transport.sendMail({ from, to, subject, html });
    return;
  }
  if (provider === "resend") {
    if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured.");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({ from, to, subject, html });
    if (error) throw new Error("Resend could not deliver the account email.");
    return;
  }
  throw new Error("EMAIL_PROVIDER must be either smtp or resend.");
}
