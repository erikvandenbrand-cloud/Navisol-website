/**
 * Eenvoudige spamcontrole voor het contactformulier, zonder externe dienst.
 *
 * - Duidelijke bots (verkeerde herkomst, te snel verstuurd) worden stil
 *   genegeerd: zij krijgen "gelukt" terug, maar er gaat geen mail uit.
 * - Berichten die verdacht lijken maar misschien echt zijn, gaan wél door, met
 *   "[Verdacht]" voor het onderwerp. Zo kun je ze met één Outlook-regel naar
 *   een aparte map sturen zonder een echte aanvraag kwijt te raken.
 */

/** Minimaal aantal milliseconden dat het formulier open moet zijn geweest. */
export const MIN_FILL_MS = 4000;

/** Een formulier dat langer dan een dag open staat, tellen we niet mee. */
const MAX_FILL_MS = 24 * 60 * 60 * 1000;

const RATE_LIMIT = 5; // inzendingen
const RATE_WINDOW_MS = 60 * 60 * 1000; // per uur, per IP

const hits = new Map<string, number[]>();

/** Telt een inzending voor dit IP; geeft false zodra de limiet is bereikt. */
export function allowedByRateLimit(ip: string, now = Date.now()) {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  // Geheugen beperkt houden
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return true;
}

export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "onbekend").trim();
}

/** Een browser stuurt bij een formulier op onze eigen site altijd een Origin mee die bij de host past. */
export function hasValidOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Is het formulier lang genoeg open geweest om door een mens te zijn ingevuld? */
export function filledByHuman(openedAt: unknown, now = Date.now()) {
  const opened = Number(openedAt);
  if (!Number.isFinite(opened) || opened <= 0) return false;
  const elapsed = now - opened;
  return elapsed >= MIN_FILL_MS && elapsed <= MAX_FILL_MS;
}

const SPAM_PHRASES = [
  "procurement manager",
  "business opportunit",
  "potential cooperation",
  "send your latest catalog",
  "catalog/brochure",
  "price list",
  "backlink",
  "guest post",
  "seo service",
  "crypto",
  "casino",
  "viagra",
  "whatsapp me",
  "telegram",
];

/** Verdacht? Links in naam/bedrijf, veel links in het bericht, of bekende spamzinnen. */
export function looksSuspicious(fields: {
  name?: unknown;
  company?: unknown;
  message?: unknown;
}) {
  const name = String(fields.name ?? "");
  const company = String(fields.company ?? "");
  const message = String(fields.message ?? "");
  const url = /(https?:\/\/|www\.)/i;
  const links = (message.match(/(https?:\/\/|www\.)/gi) ?? []).length;
  if (url.test(name) || url.test(company)) return true;
  if (links >= 2) return true;
  const text = `${name} ${company} ${message}`.toLowerCase();
  return SPAM_PHRASES.some((p) => text.includes(p));
}
