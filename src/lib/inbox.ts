import { cache } from "react";
import { getEnv } from "./db";

export const MAILBOX = "info@ecoverdevaleting.co.uk";
export const EMAILS = "/login/emails";
const inboxPath = "/inboxes/" + MAILBOX;
export const isMailId = (id: string) => /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
export const mailboxAddress = (value: string) => (value.match(/<([^<>]+)>\s*$/)?.[1] ?? value).trim().toLowerCase();
export const mailboxFolders = ["inbox", "sent", "archive", "spam", "trash"] as const;

export type Thread = { id: string; subject: string; from: string; to: string[]; read: boolean; folder: string; email_count: number; has_attachment: boolean; received_at: string };
export type Mail = {
  id: string; direction: "inbound" | "outbound"; subject: string; from: string; to: string[]; cc: string[];
  reply_to: string[]; text: string | null; html: string | null; message_id: string;
  attachments: { id: string; filename: string | null }[]; received_at: string; read: boolean;
};
export type Draft = { id: string; subject: string | null; to: string[]; cc: string[]; bcc: string[]; text: string | null; thread_id: string | null; reply_to_email_id?: string | null; attachments?: Mail["attachments"] };
export type MailList<T> = { data: T[]; has_more: boolean };

export class MailError extends Error {
  constructor(public status: number) { super(`Resend returned ${status}`); }
}

export async function resendInbox<T>(path: string, init: RequestInit = {}, absolutePath = false): Promise<T> {
  const key = await getEnv("RESEND_API_KEY");
  if (!key) throw new MailError(503);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${key}`);
  if (init.body) headers.set("Content-Type", "application/json");
  const response = await fetch(`https://api.resend.com${absolutePath ? "" : inboxPath}${path}`, {
    ...init, headers, cache: "no-store", signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new MailError(response.status);
  return response.json() as Promise<T>;
}

export function threads(params: URLSearchParams = new URLSearchParams()) {
  return resendInbox<MailList<Thread>>(`/threads${params.has("query") ? "/search" : ""}?${params}`);
}

export const unreadThreads = cache(async () => {
  try {
    const result = await threads(new URLSearchParams({ folders: "inbox", read: "false", limit: "100" }));
    return result.data;
  } catch { return []; }
});

export function unreadByAddress(items: Thread[]) {
  const counts: Record<string, number> = Object.create(null);
  for (const item of items) {
    const sender = mailboxAddress(item.from);
    counts[sender] = (counts[sender] || 0) + 1;
  }
  return counts;
}

export function inboxLink(address: string) {
  return `${EMAILS}?q=${encodeURIComponent(address)}&folder=all&to=${encodeURIComponent(address)}`;
}
