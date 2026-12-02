"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { EMAILS, isMailId, MailError, resendInbox } from "@/lib/inbox";

type Result = { error: string };
const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const recipients = (value: string) => value.split(/[;,\n]/).map((x) => x.trim()).filter(Boolean);
const validAddress = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const json = (data: object, method = "POST"): RequestInit => ({ method, body: JSON.stringify(data) });
const failure = (error: unknown): Result => ({
  error: error instanceof MailError && error.status === 422
    ? "Resend rejected the message. Check the recipients and attachment types."
    : "The mailbox request could not be completed. Please try again.",
});

export async function composeMail(_: Result | undefined, form: FormData): Promise<Result> {
  await requireAuth();
  const draftId = field(form, "draft");
  const subject = field(form, "subject");
  const text = field(form, "message");
  const mode = field(form, "intent");
  const to = recipients(field(form, "to")), cc = recipients(field(form, "cc")), bcc = recipients(field(form, "bcc"));
  const addresses = [...to, ...cc, ...bcc];
  if ((draftId && !isMailId(draftId)) || !["send", "draft"].includes(mode)) return { error: "Invalid draft." };
  if (addresses.length > 50 || addresses.some((value) => !validAddress.test(value))) return { error: "Enter valid email addresses, separated by commas." };
  if (mode === "send" && (!to.length || !subject || !text)) return { error: "Enter a recipient, subject and message." };
  if (subject.length > 200 || /[\r\n]/.test(subject) || text.length > 30000) return { error: "The subject or message is too long." };
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > 5 || files.reduce((size, file) => size + file.size, 0) > 5 * 1024 * 1024) return { error: "Use up to five attachments, 5 MB total." };
  let saved = draftId;
  try {
    const attachments = await Promise.all(files.map(async (file) => ({
      filename: file.name,
      content_type: file.type || "application/octet-stream",
      content: Buffer.from(await file.arrayBuffer()).toString("base64"),
    })));
    const body = { to, cc, bcc, subject: subject || null, text: text || null, ...(attachments.length ? { attachments } : {}) };
    if (saved) await resendInbox(`/drafts/${saved}`, json(body, "PATCH"));
    else {
      const request = json(body);
      const submission = field(form, "submission");
      if (!isMailId(submission)) return { error: "Reload the composer before sending." };
      request.headers = { "Idempotency-Key": `ecoverde-compose-${submission}` };
      saved = (await resendInbox<{ id: string }>("/drafts", request)).id;
    }
    if (mode === "send") await resendInbox(`/drafts/${saved}/send`, {method:"POST",headers:{"Idempotency-Key":`ecoverde-send-${saved}`}});
  } catch (error) { return failure(error); }
  revalidatePath(EMAILS, "layout");
  redirect(`${EMAILS}?folder=${mode === "send" ? "sent&notice=sent" : "drafts&notice=draft"}`);
}

export async function replyMail(_: Result | undefined, form: FormData): Promise<Result> {
  await requireAuth();
  const id = field(form, "thread"), message = field(form, "email"), text = field(form, "message"), submission = field(form, "submission");
  if (![id,message,submission].every(isMailId) || !text || text.length > 30000) return {error:"Enter a reply before sending."};
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > 5 || files.reduce((size, file) => size + file.size, 0) > 5 * 1024 * 1024) return { error: "Use up to five attachments, 5 MB total." };
  try {
    const attachments = await Promise.all(files.map(async (file) => ({filename:file.name,content_type:file.type || "application/octet-stream",content:Buffer.from(await file.arrayBuffer()).toString("base64")})));
    const request = json({ text, attachments });
    request.headers = { "Idempotency-Key": `ecoverde-reply-${submission}` };
    await resendInbox(`/threads/${id}/emails/${message}/reply`, request);
  } catch (error) { return failure(error); }
  revalidatePath(EMAILS, "layout");
  redirect(`${EMAILS}/thread/${id}?notice=sent`);
}

export async function updateThread(form: FormData) {
  await requireAuth();
  const id = field(form,"thread"), move = field(form,"move");
  if (!isMailId(id)) redirect(EMAILS);
  const changes = move === "unread" ? { read:false } : ["inbox", "archive", "spam", "trash"].includes(move) ? { folder:move } : null;
  if (!changes) redirect(EMAILS);
  let failed = false;
  try { await resendInbox(`/threads/${id}`, json(changes,"PATCH")); } catch { failed = true; }
  revalidatePath(EMAILS, "layout");
  redirect(failed ? `${EMAILS}/thread/${id}?notice=failed` : EMAILS);
}

export async function forwardMail(_: Result | undefined, form: FormData): Promise<Result> {
  await requireAuth();
  const thread = field(form, "thread"), email = field(form, "email"), submission = field(form, "submission");
  const to = recipients(field(form, "to"));
  const text = field(form, "message");
  if (![thread,email,submission].every(isMailId) || !to.length || to.length > 50 || to.some((value) => !validAddress.test(value)) || text.length > 30000) {
    return { error: "Enter at least one valid recipient." };
  }
  try {
    const request = json({ to, text: text || undefined });
    request.headers = { "Idempotency-Key": `ecoverde-dashboard-forward-${submission}` };
    await resendInbox(`/threads/${thread}/emails/${email}/forward`, request);
  } catch (error) { return failure(error); }
  revalidatePath(EMAILS, "layout");
  redirect(`${EMAILS}/thread/${thread}?notice=forwarded`);
}
