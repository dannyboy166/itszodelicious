// Shared sender for the order + enquire forms.
//
// Primary: our own /api/contact route (Resend) — fast, no activation step.
// Fallback: FormSubmit, if /api/contact is down or not configured. The forms
// keep FormSubmit's hidden fields (_subject, _autoresponse, _template…) for this.
//
// FormSubmit's AJAX endpoint answers HTTP 200 even when it did NOT deliver the
// email — e.g. when a new site address still needs activation it returns
// {"success":"false","message":"This form needs Activation…"}. So `res.ok` alone
// is not enough: only treat it as sent when `success` is true.

const FORMSUBMIT = "https://formsubmit.co/ajax/hello@itszodelicious.com.au";

// Vercel caps request bodies at 4.5MB; phone photos are often bigger.
const SHRINK_OVER = 1.5 * 1024 * 1024;
const MAX_SIDE = 2000;

async function shrinkImage(file: File): Promise<File> {
  if (file.size <= SHRINK_OVER || !file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file; // e.g. HEIC the browser can't decode — send as-is
  }
}

async function sendToFormSubmit(data: FormData): Promise<void> {
  const res = await fetch(FORMSUBMIT, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: data,
  });
  const json = (await res.json().catch(() => null)) as
    | { success?: string | boolean; message?: string }
    | null;
  if (!res.ok || String(json?.success) !== "true") {
    throw new Error(json?.message || `Submission failed (${res.status})`);
  }
}

export async function sendForm(data: FormData, kind: "order" | "enquiry"): Promise<void> {
  const attachment = data.get("attachment");
  if (attachment instanceof File && attachment.size > 0) {
    data.set("attachment", await shrinkImage(attachment));
  }
  data.set("_form", kind);

  try {
    const res = await fetch("/api/contact", { method: "POST", body: data });
    if (res.ok) return;
    if (res.status === 400) throw new Error("Invalid submission"); // don't retry bad input
  } catch (err) {
    if (err instanceof Error && err.message === "Invalid submission") throw err;
  }
  await sendToFormSubmit(data);
}
