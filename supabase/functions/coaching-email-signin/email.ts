// The sign-in email, in the app's own look: a clear sky, the code, and the land it opens on.
// One place for the words and the page, so a test can read exactly what is sent.
// The pictures come from this same function (GET ?art=day). Their sky is clear, so they stand on any background a mail app paints.
export const ART = "https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/coaching-email-signin?v=1&art=";
export const FROM = "FORM <access@send.speedandform.com>";

const FONT = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif";

export const esc = (value: string) => String(value).replace(/[&<>"']/g, (c) => (({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}) as Record<string, string>)[c]);

/** What it's called in the inbox. The code is first, so it can be read without opening the email. */
export const subject = (code: string) => code ? `${code} is your FORM code` : "Your FORM sign-in link";

function page(preheader: string, title: string, inner: string, art: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(title)}</title>
<style>
  :root{color-scheme:light dark}
  .n{display:none!important}
  @media (max-width:520px){.out{padding:0!important}.card{border-radius:0!important}}
  @media (prefers-color-scheme:dark){
    .bg,.out{background:#0b0f15!important}
    .card{background:#141b25!important}
    .ink{color:#ffffff!important}.soft{color:#b9c4d0!important}
    .code{background:#263240!important;color:#ffffff!important}
    .d{display:none!important}.n{display:block!important;max-height:none!important}
  }
</style>
</head>
<body class="bg" style="margin:0;padding:0;background:#ffffff;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background:#ffffff;">
<tr><td align="center" class="out" style="padding:28px 16px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="card" bgcolor="#f4f5f4" style="max-width:480px;background:#f4f5f4;border-radius:30px;overflow:hidden;">
<tr><td style="padding:36px 32px 0;font-family:${FONT};">
<img class="d" src="${art}mark" width="92" alt="FORM" style="display:block;width:92px;height:auto;border:0;font-size:17px;font-weight:700;color:#1c1c1c;">
<!--[if !mso]><!--><div class="n" style="display:none;max-height:0;overflow:hidden;"><img src="${art}mark-night" width="92" alt="" style="display:block;width:92px;height:auto;border:0;"></div><!--<![endif]-->
${inner}
</td></tr>
<tr><td style="padding:30px 0 0;font-size:0;line-height:0;">
<img class="d" src="${art}day" width="480" alt="" style="display:block;width:100%;height:auto;border:0;">
<!--[if !mso]><!--><div class="n" style="display:none;max-height:0;overflow:hidden;"><img src="${art}night" width="480" alt="" style="display:block;width:100%;height:auto;border:0;"></div><!--<![endif]-->
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const heading = (text: string) =>
  `<h1 class="ink" style="margin:34px 0 0;font-family:${FONT};font-size:42px;line-height:46px;font-weight:300;letter-spacing:-1.2px;color:#1c1c1c;">${text}</h1>`;
const line = (html: string, top: number, size = 17) =>
  `<p class="soft" style="margin:${top}px 0 0;font-family:${FONT};font-size:${size}px;line-height:${Math.round(size * 1.45)}px;color:#4d5359;">${html}</p>`;
const link = (url: string, text: string) =>
  `<a href="${esc(url)}" class="ink" style="color:#1c1c1c;font-weight:600;text-decoration:underline;text-underline-offset:3px;">${text}</a>`;
const FOOT = "Didn’t ask for this? You can ignore it<br>Stuck? Reply to this email";

export function codeHtml(code: string, openUrl: string, art = ART) {
  // The six numbers are one piece of text: a press selects all of them, and a phone can fill them in.
  return page("Type it into FORM. It works once", "Your code", `${heading("Your code")}
${line("Type it into FORM", 8)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0;"><tr>
<td align="center" class="code" bgcolor="#ffffff" style="background:#ffffff;border-radius:24px;padding:22px 6px 22px 16px;font-family:${FONT};font-size:46px;line-height:52px;font-weight:400;letter-spacing:10px;color:#1c1c1c;white-space:nowrap;font-variant-numeric:tabular-nums;">${esc(code)}</td>
</tr></table>
${line(`Already on your phone? ${link(openUrl, "Sign in here")}`, 24, 16)}
${line(FOOT, 18, 14)}`, art);
}

export const codeText = (code: string, openUrl: string) =>
  `Your code\n\n${code}\n\nType it into FORM. It works once.\n\nAlready on your phone? Sign in here:\n${openUrl}\n\nDidn’t ask for this? You can ignore it.\nStuck? Reply to this email.\n`;

export function linkHtml(openUrl: string, art = ART) {
  return page("Open it on your phone. It works once", "Sign in", `${heading("Sign in")}
${line("Open this on your phone", 8)}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0;"><tr>
<td bgcolor="#255176" style="background:#255176;border-radius:28px;"><a href="${esc(openUrl)}" style="display:inline-block;padding:17px 34px;font-family:${FONT};font-size:17px;line-height:22px;font-weight:600;color:#ffffff;text-decoration:none;">Sign in</a></td>
</tr></table>
${line("It works once", 20, 16)}
${line(FOOT, 18, 14)}`, art);
}

export const linkText = (openUrl: string) =>
  `Sign in\n\nOpen this on your phone. It works once.\n${openUrl}\n\nDidn’t ask for this? You can ignore it.\nStuck? Reply to this email.\n`;
