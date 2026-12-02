import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { EMAILS, MAILBOX, isMailId, mailboxAddress, MailError, resendInbox, type Mail, type MailList, type Thread } from "@/lib/inbox";
import { fmtDateTime } from "../../../ui";
import { updateThread } from "../../actions";
import { Forward, Reply } from "../../Compose";

export default async function Conversation({ params, searchParams }: {
  params: Promise<{id:string}>;
  searchParams: Promise<{notice?:string; after?:string}>;
}) {
  await requireAuth();
  const { id } = await params;
  const { notice, after } = await searchParams;
  if (!isMailId(id)) notFound();
  const query = new URLSearchParams({limit:"100"});
  if (typeof after === "string" && isMailId(after)) query.set("after",after);
  const result = await Promise.all([
    resendInbox<Thread>(`/threads/${id}`),
    resendInbox<MailList<Mail>>(`/threads/${id}/emails?${query}`),
  ]).catch((error) => {
    if (error instanceof MailError && error.status === 404) notFound();
    return null;
  });
  if (!result) return <><Link href={EMAILS} className="back">← Emails</Link><p className="flash flash--err">The conversation could not be loaded. Refresh to try again.</p></>;
  const [thread, messages] = result;
  if (!thread.read) {
    await resendInbox(`/threads/${id}`, {method:"PATCH",body:JSON.stringify({read:true})}).catch(() => undefined);
  }
  const ordered = [...messages.data].sort((a,b)=>Date.parse(a.received_at)-Date.parse(b.received_at));
  const newest = [...ordered].reverse().find((message) => message.direction === "inbound") ?? ordered.at(-1);
  const contact = newest?.direction === "inbound"
    ? mailboxAddress(newest.reply_to?.[0] || newest.from)
    : mailboxAddress(newest?.to?.[0] || "");
  const db = contact && contact !== MAILBOX ? await getDB() : null;
  const booking = db ? await db.prepare("SELECT id, name, phone FROM bookings WHERE lower(email)=? ORDER BY created_at DESC LIMIT 1")
    .bind(contact).first<{id:number;name:string;phone:string}>() : null;
  return <div className="mailbox">
    <Link href={EMAILS} className="back">← Emails</Link>
    <div className="main__head"><h1>{thread.subject || "(No subject)"}</h1></div>
    <form action={updateThread} className="mail-actions mail-thread-actions">
      <input type="hidden" name="thread" value={id} />
      <button className="abtn abtn--ghost" name="move" value="unread">Mark unread</button>
      {thread.folder !== "archive" && <button className="abtn abtn--ghost" name="move" value="archive">Archive</button>}
      {thread.folder !== "spam" && <button className="abtn abtn--ghost" name="move" value="spam">Spam</button>}
      {thread.folder !== "trash" && <button className="abtn abtn--ghost" name="move" value="trash">Move to trash</button>}
      {["archive","spam","trash"].includes(thread.folder) && <button className="abtn" name="move" value="inbox">Move to inbox</button>}
    </form>
    {(notice === "sent" || notice === "forwarded") && <p className="flash" role="status">{notice === "sent" ? "Reply sent." : "Email forwarded."}</p>}
    {notice === "failed" && <p className="flash flash--err" role="alert">Could not update the conversation.</p>}
    {booking && <details className="panel mail-contact">
      <summary>View Details</summary>
      <p>{booking.name} · {contact}</p>
      <div className="mail-actions">
        <Link className="abtn abtn--ghost" href={`/login/bookings/${booking.id}`}>Open booking</Link>
        {booking.phone && <a className="abtn" href={`tel:${booking.phone.replace(/[^+\d]/g,"")}`}>Call {booking.phone}</a>}
      </div>
    </details>}
    {messages.has_more && messages.data.at(-1) && <Link className="abtn abtn--ghost" href={`${EMAILS}/thread/${id}?after=${messages.data.at(-1)!.id}`}>More messages</Link>}
    <div className="mail-conversation">
      {ordered.map((message) => <article className="panel mail-message" key={message.id}>
        <header>
          <strong>{message.direction === "outbound" ? "You" : message.from}</strong>
          <time dateTime={message.received_at}>{fmtDateTime(message.received_at)}</time>
        </header>
        <p className="mail-subtle">To {message.to?.join(", ")}{message.cc?.length ? ` · Cc ${message.cc.join(", ")}` : ""}</p>
        {message.text ? <div className="mail-message__text">{message.text}</div> :
          message.html ? <iframe title="Email content" sandbox="" srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">${message.html}`} /> : null}
        {!!message.attachments?.length && <p className="mail-attachment">Attachments: {message.attachments.map((file) => <a className="mail-download" key={file.id} href={`/api/admin/mail-attachment?thread=${id}&message=${message.id}&file=${file.id}`}>{file.filename || "Download"}</a>)}</p>}
      </article>)}
    </div>
    {newest && !after && <Forward thread={id} email={newest.id} submission={crypto.randomUUID()} />}
    {newest && !after && (contact && contact !== MAILBOX
      ? <section className="panel"><Reply thread={id} email={newest.id} submission={crypto.randomUUID()} /></section>
      : <p className="mail-subtle">This message has no external reply address.</p>)}
  </div>;
}
