import { NextResponse } from "next/server";
import { RECIPIENTS, isMailConfigured, sendMail, escapeHtml } from "@/lib/mail";
import {
  allowedByRateLimit,
  clientIp,
  filledByHuman,
  hasValidOrigin,
  looksSuspicious,
} from "@/lib/spam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUBJECT_LABELS: Record<string, string> = {
  custom: "Jachtbouw op maat",
  partner: "Ontwikkel- & bouwpartner",
  other: "Iets anders",
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      name = "",
      company = "",
      email = "",
      phone = "",
      subject = "",
      message = "",
      botField = "",
      openedAt = 0,
    } = body ?? {};

    // Duidelijke bots krijgen "gelukt" terug, maar er gaat geen mail uit:
    // verborgen veld ingevuld, niet vanaf onze eigen site, of te snel verstuurd.
    if (botField || !hasValidOrigin(req) || !filledByHuman(openedAt)) {
      return NextResponse.json({ ok: true });
    }

    if (!allowedByRateLimit(clientIp(req))) {
      return NextResponse.json(
        { ok: false, error: "Te veel berichten. Probeer het later opnieuw." },
        { status: 429 },
      );
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Vul naam, e-mail en bericht in." },
        { status: 400 },
      );
    }

    if (!isMailConfigured()) {
      console.error("Mail is not configured. Set RESEND_API_KEY.");
      return NextResponse.json(
        { ok: false, error: "E-mailservice is nog niet geconfigureerd." },
        { status: 500 },
      );
    }

    const subjectLabel = SUBJECT_LABELS[subject] ?? subject ?? "—";

    const text = [
      `Naam: ${name}`,
      company ? `Bedrijf: ${company}` : null,
      `E-mail: ${email}`,
      phone ? `Telefoon: ${phone}` : null,
      `Onderwerp: ${subjectLabel}`,
      "",
      "Bericht:",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const row = (label: string, value: string) =>
      `<tr><td style="padding:4px 20px 4px 0;color:#5b6b75;vertical-align:top;">${label}</td><td style="color:#142430;">${value}</td></tr>`;

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#142430;">
        <h2 style="margin:0 0 16px;font-size:18px;">Nieuw bericht via het contactformulier</h2>
        <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
          ${row("Naam", escapeHtml(name))}
          ${company ? row("Bedrijf", escapeHtml(company)) : ""}
          ${row("E-mail", `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>`)}
          ${phone ? row("Telefoon", escapeHtml(phone)) : ""}
          ${row("Onderwerp", escapeHtml(subjectLabel))}
        </table>
        <p style="margin:16px 0 4px;color:#5b6b75;font-size:14px;">Bericht</p>
        <p style="white-space:pre-wrap;margin:0;font-size:14px;">${escapeHtml(message)}</p>
      </div>
    `;

    await sendMail({
      to: RECIPIENTS,
      replyTo: `${String(name).replace(/["<>]/g, "")} <${email}>`,
      subject: `${looksSuspicious({ name, company, message }) ? "[Verdacht] " : ""}Contactformulier — ${subjectLabel} (${name})`,
      text,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { ok: false, error: "Verzenden mislukt." },
      { status: 500 },
    );
  }
}
