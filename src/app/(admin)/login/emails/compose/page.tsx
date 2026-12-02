import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { EMAILS, MAILBOX, isMailId, resendInbox, type Draft } from "@/lib/inbox";
import { Compose } from "../Compose";

export default async function ComposePage({searchParams}: {searchParams: Promise<{ to?: string; draft?: string }>}) {
  await requireAuth();
  const { to, draft: id } = await searchParams;
  const draft = typeof id === "string" && isMailId(id) ? await resendInbox<Draft>(`/drafts/${id}`).catch(() => null) : undefined;
  return <>
    <Link href={EMAILS} className="back">← Emails</Link>
    <div className="main__head"><h1>{draft ? "Edit draft" : "New email"}</h1></div>
    <p className="mail-subtle">From {MAILBOX}</p>
    {draft === null || draft?.thread_id ? <p className="flash flash--err">This draft could not be opened here. Open the original conversation in Resend.</p> :
      <section className="panel"><Compose to={typeof to === "string" ? to.slice(0,254) : ""} draft={draft} submission={crypto.randomUUID()} /></section>}
  </>;
}
