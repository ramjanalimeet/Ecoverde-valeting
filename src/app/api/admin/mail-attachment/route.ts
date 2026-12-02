import { isAuthenticated } from "@/lib/auth";
import { isMailId, mailboxAddress, resendInbox, type Mail, type MailList } from "@/lib/inbox";

type Original = { id: string; message_id: string; subject: string; from: string; to: string[]; created_at: string };
type Attachment = { id: string; download_url: string };

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!await isAuthenticated()) return new Response(null, { status: 401 });
  const params = new URL(request.url).searchParams;
  const thread = params.get("thread") ?? "", message = params.get("message") ?? "", file = params.get("file") ?? "";
  if (![thread, message, file].every(isMailId)) return new Response("Attachment not found.", { status: 404 });

  try {
    const mail = await resendInbox<Mail>(`/threads/${thread}/emails/${message}`);
    if (!mail.attachments.some((item) => item.id === file)) return new Response("Attachment not found.", { status: 404 });
    const incoming = mail.direction === "inbound";
    const endpoint = incoming ? "/emails/receiving" : "/emails";
    const original = (await resendInbox<MailList<Original>>(`${endpoint}?limit=100`, {}, true)).data.find((item) =>
      incoming ? item.message_id === mail.message_id && mailboxAddress(item.from) === mailboxAddress(mail.from)
        : item.subject === mail.subject && item.to?.some((to) => mail.to.includes(to)) &&
          Math.abs(Date.parse(item.created_at) - Date.parse(mail.received_at)) < 10000
    );
    if (original) {
      const listed = await resendInbox<MailList<Attachment>>(`${endpoint}/${original.id}/attachments`, {}, true);
      const attachment = listed.data.find((item) => item.id === file);
      if (attachment && new URL(attachment.download_url).protocol === "https:") {
        return new Response(null, { status: 302, headers: { Location: attachment.download_url, "Cache-Control": "no-store" } });
      }
    }
  } catch { /* A copy of the attachment remains in the original inbox. */ }
  return new Response(null, { status: 302, headers: { Location: "https://resend.com/inboxes", "Cache-Control": "no-store" } });
}
