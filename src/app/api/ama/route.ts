import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getHomeContent } from "@/lib/vault";

export const runtime = "nodejs";

const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    rateBuckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(ip, hits);
  return false;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatLagosIsoDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many questions sent recently. Please try again later." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Silent honeypot trap for bots
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, mode: "delivered" });
  }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 300) : "";
  const details = typeof body.details === "string" ? body.details.trim().slice(0, 2000) : "";

  if (!question) {
    return NextResponse.json({ error: "Write a question before submitting." }, { status: 400 });
  }

  const home = getHomeContent();
  const toEmail = process.env.CONTACT_TO_EMAIL || home.email;
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "Portfolio Note <onboarding@resend.dev>";
  const isoDate = formatLagosIsoDate();
  const subject = `AMA: ${question.slice(0, 90)}`;

  // Pre-formatted block that drops straight into content/pages/AMA.md in Obsidian
  const obsidianBlock = `## ${question.replace(/\r?\n/g, " ")}\n${isoDate} | 0 likes\n\nWrite your answer here.`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f6f6f6;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;border-collapse:separate;background-color:#ffffff;border:1px solid #e6e6e6;border-radius:14px;">
            <tr>
              <td style="padding:20px 32px;border-bottom:1px solid #efefef;font-size:12.5px;color:#737373;">
                New AMA question &middot; ${escapeHtml(isoDate)}
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 24px 32px;">
                <h1 style="margin:0 0 14px 0;font-size:20px;font-weight:600;line-height:1.35;color:#111111;letter-spacing:-0.02em;">
                  ${escapeHtml(question)}
                </h1>
                ${
                  details
                    ? `<p style="margin:0 0 22px 0;color:#404040;font-size:15.5px;line-height:1.65;">${escapeHtml(details).replace(/\r?\n/g, "<br />")}</p>`
                    : ""
                }
                <p style="margin:22px 0 8px 0;font-size:12px;font-weight:500;color:#737373;">
                  Paste into Obsidian (content/pages/AMA.md):
                </p>
                <pre style="margin:0;padding:14px 16px;background-color:#f6f6f6;border:1px solid #e6e6e6;border-radius:8px;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;line-height:1.55;color:#171717;white-space:pre-wrap;">${escapeHtml(obsidianBlock)}</pre>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `New AMA question (${isoDate})`,
    "",
    question,
    details ? `\nContext:\n${details}` : "",
    "\n--- Paste into content/pages/AMA.md ---",
    obsidianBlock,
  ]
    .filter(Boolean)
    .join("\n");

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "development") {
      const inboxDir = path.join(process.cwd(), ".tmp", "ama-inbox");
      fs.mkdirSync(inboxDir, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      fs.writeFileSync(path.join(inboxDir, `${stamp}.md`), `${obsidianBlock}\n`, "utf8");
      return NextResponse.json({ ok: true, mode: "local-preview" });
    }
    return NextResponse.json(
      { error: "Question delivery is not configured yet. Please email directly." },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text,
    });

    if (error) {
      console.error("[ama] Resend send failed:", error.name, error.message);
      return NextResponse.json(
        { error: "Could not send your question right now. Try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, mode: "delivered", id: data?.id });
  } catch (err) {
    console.error("[ama] Resend request error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      { error: "Network error while sending. Please try again." },
      { status: 502 }
    );
  }
}
