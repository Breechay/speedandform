import { createClient } from "jsr:@supabase/supabase-js@2";
import { codeHtml, codeText, FROM, linkHtml, linkText, subject } from "./email.ts";
import { pictures } from "./art.ts";

// v5 (Dec 28, 2026): the email in the app's look (email.ts), and its pictures (GET ?art=).
// Who is admitted, the rate limit, the code and the link are as they were in v4 (Oct 13, 2026):
// the email carries the one-time code for the app and keeps the link for a phone's browser.
// If no code comes back, the email is the link alone.
const REDIRECT_TO = "https://speedandform.com/auth/record-callback/";
const HANDOFF_BASE = "https://speedandform.com/auth/app-signin/";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REPLY_TO = "support@speedandform.com";

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req: Request) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  if (req.method === "GET" || req.method === "HEAD") {
    const name = new URL(req.url).searchParams.get("art") ?? "";
    if (!Object.hasOwn(pictures, name)) return new Response(null, { status: 404, headers });
    return new Response(req.method === "HEAD" ? null : Uint8Array.from(atob(pictures[name]), (c) => c.charCodeAt(0)), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ code: "method_not_allowed" }), { status: 405, headers });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ code: "invalid_request" }), { status: 400, headers });
  }

  const rawEmail = typeof (body as Record<string, unknown>)?.email === "string"
    ? String((body as Record<string, unknown>).email)
    : "";
  const email = rawEmail.trim().toLowerCase();

  // Admission stays intentionally non-enumerating.
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return new Response(JSON.stringify({ state: "received" }), { status: 202, headers });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("NEWSLETTER_RESEND_API_KEY") || Deno.env.get("RESEND_API_KEY");

  if (!supabaseUrl || !serviceRoleKey || !resendKey) {
    return new Response(JSON.stringify({ code: "unavailable" }), { status: 503, headers });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const emailHash = await sha256(email);
  const { data: admission, error: admissionError } = await admin.rpc(
    "coaching_magic_link_admit",
    { p_email: email, p_email_hash: emailHash },
  );

  if (admissionError) {
    return new Response(JSON.stringify({ code: "unavailable" }), { status: 503, headers });
  }

  if (admission !== "ok_existing" && admission !== "ok_new") {
    return new Response(JSON.stringify({ state: "received" }), { status: 202, headers });
  }

  const linkType = admission === "ok_new" ? "invite" : "magiclink";
  const { data: generated, error: linkError } = await admin.auth.admin.generateLink({
    type: linkType,
    email,
    options: { redirectTo: REDIRECT_TO },
  } as any);

  const props = (generated?.properties ?? {}) as Record<string, unknown>;
  const actionLink = (props.action_link as string) || (props.actionLink as string);
  const rawCode = (props.email_otp as string) || (props.emailOtp as string) || "";
  const code = /^\d{6,10}$/.test(rawCode) ? rawCode : "";

  if (linkError || !actionLink) {
    return new Response(JSON.stringify({ code: "email_unavailable" }), { status: 503, headers });
  }

  // Keep the one-time provider URL out of normal server logs and referrers.
  // The fragment reaches a scanner-safe page; only an explicit tap begins verification.
  const openUrl = `${HANDOFF_BASE}#continue=${encodeURIComponent(actionLink)}`;

  const resend = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [email],
      subject: subject(code),
      html: code ? codeHtml(code, openUrl) : linkHtml(openUrl),
      text: code ? codeText(code, openUrl) : linkText(openUrl),
      reply_to: REPLY_TO,
      tags: [{ name: "stream", value: "form_auth" }],
    }),
  });

  if (!resend.ok) {
    return new Response(JSON.stringify({ code: "email_unavailable" }), { status: 503, headers });
  }

  return new Response(JSON.stringify({ state: "received" }), { status: 202, headers });
});
