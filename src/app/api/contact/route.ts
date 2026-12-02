// POST /api/contact — order + enquire form submissions, sent via Resend.
//
// Public endpoint. Emails Zoe the submission (Reply-To = the customer) and sends
// the customer a confirmation. Subjects and confirmation text are fixed here,
// not taken from the request, so the endpoint can't be used to send arbitrary
// mail. If this returns non-2xx the client falls back to FormSubmit.

const ZOE = "hello@itszodelicious.com.au";
const FROM_NOTIFY = "It's Zo Delicious Website <website@itszodelicious.com.au>";
const FROM_ZOE = "Zoe at It's Zo Delicious <hello@itszodelicious.com.au>";

const FORMS = {
  order: {
    subject: "New Order - It's Zo Delicious",
    confirmSubject: "We've received your order - It's Zo Delicious",
    confirm:
      "Thank you for your order with It's Zo Delicious! I've received your details and I'll be in touch soon with a quote. If it's urgent, feel free to reply to this email.",
  },
  enquiry: {
    subject: "New Enquiry - It's Zo Delicious",
    confirmSubject: "Thanks for your enquiry - It's Zo Delicious",
    confirm:
      "Thanks for getting in touch with It's Zo Delicious! I've received your message and I'll get back to you as soon as I can.",
  },
} as const;

const MAX_FIELD = 5000;
const MAX_ATTACHMENT = 4 * 1024 * 1024;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const label = (key: string) =>
  key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

async function sendEmail(apiKey: string, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "Email not configured" }, { status: 503 });
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Bad request" }, { status: 400 });
  }

  // Honeypot filled = bot. Pretend it worked so it doesn't retry.
  if (data.get("_honey")?.toString()) return Response.json({ ok: true });

  const kind = data.get("_form")?.toString() === "order" ? "order" : "enquiry";
  const form = FORMS[kind];
  const str = (k: string) => (data.get(k)?.toString() ?? "").trim().slice(0, MAX_FIELD);
  const name = str("name");
  const email = str("email");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Name and a valid email are required" }, { status: 400 });
  }

  // Every filled-in, non-internal text field, in form order.
  const rows: [string, string][] = [];
  for (const [key, value] of data.entries()) {
    if (key.startsWith("_") || typeof value !== "string") continue;
    const v = value.trim().slice(0, MAX_FIELD);
    if (v) rows.push([label(key), v]);
  }

  const attachments: { filename: string; content: string }[] = [];
  const file = data.get("attachment");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_ATTACHMENT || !file.type.startsWith("image/")) {
      rows.push(["Attachment", `(not attached: ${file.name} was too large or not an image)`]);
    } else {
      attachments.push({
        filename: file.name || "inspiration.jpg",
        content: Buffer.from(await file.arrayBuffer()).toString("base64"),
      });
    }
  }

  const html = `
    <p>Someone just submitted the ${kind} form on itszodelicious.com.au. Hit reply to answer them.</p>
    <table cellpadding="8" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="border:1px solid #eee;background:#fdf2f5;font-weight:600;vertical-align:top">${esc(k)}</td><td style="border:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`,
        )
        .join("")}
    </table>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  try {
    await sendEmail(apiKey, {
      from: FROM_NOTIFY,
      to: [ZOE],
      reply_to: email,
      subject: `${form.subject} (${name})`,
      html,
      text,
      ...(attachments.length && { attachments }),
    });
  } catch (err) {
    console.error("contact: notify failed", err);
    return Response.json({ ok: false, error: "Send failed" }, { status: 502 });
  }

  // Customer confirmation is best-effort: Zoe already has the submission.
  try {
    await sendEmail(apiKey, {
      from: FROM_ZOE,
      to: [email],
      reply_to: ZOE,
      subject: form.confirmSubject,
      text: `Hi ${name},\n\n${form.confirm}\n\nZoe x\nIt's Zo Delicious\nitszodelicious.com.au · 0451 997 323`,
    });
  } catch (err) {
    console.error("contact: confirmation failed", err);
  }

  return Response.json({ ok: true });
}
