"use client";

import { useActionState } from "react";
import type { Draft } from "@/lib/inbox";
import { composeMail, forwardMail, replyMail } from "./actions";

export function Compose({ draft, to, submission }: {draft?: Draft; to: string; submission:string}) {
  const [state, action, pending] = useActionState(composeMail, undefined);
  return <form action={action} className="panel__body form-a mail-compose">
    {draft && <input type="hidden" name="draft" value={draft.id} />}
    <input type="hidden" name="submission" value={submission} />
    <label>To<input name="to" defaultValue={draft?.to?.join(", ") ?? to} placeholder="customer@example.com" /></label>
    <details><summary>Cc / Bcc</summary>
      <label>Cc<input name="cc" defaultValue={draft?.cc?.join(", ")} /></label>
      <label>Bcc<input name="bcc" defaultValue={draft?.bcc?.join(", ")} /></label>
    </details>
    <label>Subject<input name="subject" maxLength={200} defaultValue={draft?.subject ?? ""} /></label>
    <label>Message<textarea name="message" rows={9} maxLength={30000} defaultValue={draft?.text ?? ""} /></label>
    {draft?.attachments?.length ? <p>Saved attachments: {draft.attachments.map((file)=>file.filename).join(", ")}</p> : null}
    <label>Attachments (5 MB total)<input name="files" type="file" multiple /></label>
    {state?.error && <p className="flash flash--err" role="alert">{state.error}</p>}
    <div className="mail-actions">
      <button className="abtn" name="intent" value="send" disabled={pending}>Send</button>
      <button className="abtn abtn--ghost" name="intent" value="draft" disabled={pending}>Save draft</button>
    </div>
  </form>;
}

export function Reply({ thread, email, submission }: {thread:string; email:string; submission:string}) {
  const [state, action, pending] = useActionState(replyMail, undefined);
  return <form action={action} className="panel__body form-a mail-compose">
    <input type="hidden" name="thread" value={thread} />
    <input type="hidden" name="email" value={email} />
    <input type="hidden" name="submission" value={submission} />
    <label>Reply<textarea name="message" required rows={5} maxLength={30000} /></label>
    <label>Attachments (5 MB total)<input name="files" type="file" multiple /></label>
    {state?.error && <p className="flash flash--err" role="alert">{state.error}</p>}
    <button className="abtn" disabled={pending}>Send reply</button>
  </form>;
}

export function Forward({ thread, email, submission }: {thread:string; email:string; submission:string}) {
  const [state, action, pending] = useActionState(forwardMail, undefined);
  return <details className="panel mail-contact" open={Boolean(state?.error) || undefined}>
    <summary>Forward email</summary>
    <form action={action} className="form-a mail-compose">
      <input type="hidden" name="thread" value={thread} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="submission" value={submission} />
      <label>To<input name="to" placeholder="customer@example.com" required /></label>
      <label>Note <textarea name="message" rows={3} maxLength={30000} /></label>
      {state?.error && <p className="flash flash--err" role="alert">{state.error}</p>}
      <button className="abtn" disabled={pending}>Send forward</button>
    </form>
  </details>;
}
