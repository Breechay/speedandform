// The real handler, with sign-in and the mail service stood in for. Nothing is sent.
// Run where jsr.io is not reachable: deno test --import-map with jsr:@supabase/supabase-js@2 mapped to npm:@supabase/supabase-js@2.
const eq = (a: unknown, b: unknown, m = "") => { if (a !== b) throw new Error(`${m}: ${a} is not ${b}`); };
const ok = (v: unknown, m: string) => { if (!v) throw new Error(m); };
let handler!: (r: Request) => Promise<Response>;
(Deno as any).serve = (h: typeof handler) => { handler = h; };
Deno.env.set("SUPABASE_URL", "https://x.supabase.co"); Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test"); Deno.env.set("RESEND_API_KEY", "test");
let otp = "012345", admission = "ok_existing", sent: any[] = [];
globalThis.fetch = (async (input: any, init?: any) => {
  const url = String(input?.url ?? input), json = (v: unknown) => new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json" } });
  if (url.includes("coaching_magic_link_admit")) return json(admission);
  if (url.includes("generate_link")) return json({ action_link: "https://x.supabase.co/auth/v1/verify?token=a&type=magiclink", email_otp: otp, id: "1", email: "a@b.co" });
  if (url.includes("api.resend.com")) { sent.push(JSON.parse(init.body)); return json({ id: "1" }); }
  throw new Error("unexpected call: " + url);
}) as typeof fetch;
await import("./index.ts");
const ask = () => handler(new Request("https://f/x", { method: "POST", body: JSON.stringify({ email: " A@b.co " }) }));

Deno.test({ name: "a code email", sanitizeOps: false, sanitizeResources: false, fn: async () => {
  sent = []; eq((await ask()).status, 202); eq(sent.length, 1);
  const m = sent[0];
  eq(m.subject, "012345 is your FORM code"); eq(m.to[0], "a@b.co"); eq(m.reply_to, "support@speedandform.com");
  ok(m.html.includes(">012345<"), "the code is one piece of text");
  ok(m.html.includes("https://speedandform.com/auth/app-signin/#continue=https%3A%2F%2Fx.supabase.co"), "the same link as before");
  ok(m.text.includes("012345") && m.text.includes("#continue="), "plain text has both");
  ok(!/PRIVATE ACCESS|Courier|sf-emblem/.test(m.html), "nothing of the old one");
  for (const [, src] of m.html.matchAll(/src="([^"]+)"/g)) {
    const r = await handler(new Request(src)); eq(r.status, 200, src); eq(r.headers.get("content-type"), "image/png");
    const b = new Uint8Array(await r.arrayBuffer()); eq(b[1], 0x50, "a real picture");
  }
} });
Deno.test({ name: "with no code, the link email", sanitizeOps: false, sanitizeResources: false, fn: async () => {
  sent = []; otp = ""; eq((await ask()).status, 202); otp = "012345";
  eq(sent[0].subject, "Your FORM sign-in link"); ok(sent[0].html.includes("#continue="), "link");
} });
Deno.test({ name: "someone turned away gets the same answer and no email", sanitizeOps: false, sanitizeResources: false, fn: async () => {
  sent = []; admission = "limited"; const r = await ask(); admission = "ok_existing";
  eq(r.status, 202); eq(await r.text(), '{"state":"received"}'); eq(sent.length, 0);
} });
Deno.test("no other picture, no other method", async () => {
  eq((await handler(new Request("https://f/x?art=constructor"))).status, 404); eq((await handler(new Request("https://f/x", { method: "PUT" }))).status, 405);
});
