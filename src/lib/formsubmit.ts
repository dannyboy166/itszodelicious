// Shared FormSubmit sender for the order + enquire forms.
//
// FormSubmit's AJAX endpoint answers HTTP 200 even when it did NOT deliver the
// email — e.g. when a new site address still needs activation it returns
// {"success":"false","message":"This form needs Activation…"}. So `res.ok` alone
// is not enough: only treat the submission as sent when `success` is true.

const ENDPOINT = "https://formsubmit.co/ajax/hello@itszodelicious.com.au";

export async function sendToFormSubmit(data: FormData): Promise<void> {
  const res = await fetch(ENDPOINT, {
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
