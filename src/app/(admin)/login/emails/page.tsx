import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { EMAILS, MAILBOX, isMailId, mailboxFolders, resendInbox, threads, unreadThreads, type Draft, type MailList } from "@/lib/inbox";
import { fmtDateTime } from "../ui";
import { MailIcon, PlusIcon } from "@/components/Icons";
import { SearchIcon } from "../LeadList";
import Refresh from "./Refresh";

const folders = [...mailboxFolders, "drafts", "all"] as const;
type Params = Record<string, string | string[] | undefined>;

export default async function Inbox({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAuth();
  const params = await searchParams;
  const field = (name: string) => typeof params[name] === "string" ? params[name] as string : "";
  const folder = folders.find((value) => value === field("folder")) ?? "inbox";
  const q = field("q").trim().slice(0, 256).split(/\s+/).slice(0,32).join(" ");
  const to = field("to").slice(0,254);
  const after = isMailId(field("after")) ? field("after") : "";
  const query = new URLSearchParams({limit:"25"});
  if (after) query.set("after",after);
  if (folder !== "drafts") {
    query.set("folders",folder === "all" ? "inbox,sent,archive" : folder);
    if (q) query.set("query", q);
  }
  const [unread, result] = await Promise.all([
    unreadThreads(),
    (folder === "drafts"
      ? resendInbox<MailList<Draft>>(`/drafts?${query}`)
      : threads(query)).catch(() => null),
  ]);
  const href = (changes: Record<string,string>) => {
    const merged = new URLSearchParams();
    for (const [key, value] of Object.entries({ folder, q, to, ...changes })) if (value) merged.set(key,value);
    return `${EMAILS}?${merged}`;
  };
  return <div className="mailbox inbox-page">
    <Refresh />
    <div className="main__head mail-head">
      <div className="inbox-identity"><span className="inbox-identity__icon"><MailIcon /></span><div><h1>Emails</h1><p className="mail-subtle">{MAILBOX}</p></div></div>
      <div className="mail-actions">
        <Link className="abtn abtn--ghost" href={`${EMAILS}/activity`}>Activity & templates</Link>
        <Link className="abtn" href={`${EMAILS}/compose${to ? `?to=${encodeURIComponent(to)}` : ""}`}><PlusIcon /> New email</Link>
      </div>
    </div>
    {field("notice") === "sent" && <p className="flash" role="status">Email sent.</p>}
    {field("notice") === "draft" && <p className="flash" role="status">Draft saved.</p>}
    <nav className="mail-folders" aria-label="Email folders">
      {folders.map((name) => <Link key={name} href={href({folder:name,q:""})} aria-current={folder === name ? "true" : undefined}>
        {name === "all" ? "All mail" : name.charAt(0).toUpperCase() + name.slice(1)}
        {name === "inbox" && unread.length > 0 && <span className="mail-counter">{unread.length}{unread.length === 100 ? "+" : ""}</span>}
      </Link>)}
    </nav>
    {folder !== "drafts" && <form className="mail-search" action={EMAILS} role="search" key={href({})}>
      <input type="hidden" name="folder" value={folder} />
      {to && <input type="hidden" name="to" value={to} />}
      <SearchIcon /><input type="search" name="q" defaultValue={q} placeholder="Search email" aria-label="Search email" /><button className="abtn" type="submit">Search</button>
    </form>}
    <section className="panel inbox-messages" aria-label="Messages">
      {!result ? <p className="empty-state">The mailbox is temporarily unavailable. Refresh to try again.</p>
        : !result.data.length ? <p className="empty-state">{q && folder !== "drafts" ? "No conversations match this search." : "No messages in this folder."}</p>
        : <ul className="mail-list">{result.data.map((item) => {
          const draft = !("from" in item);
          const address = (draft || item.folder === "sent" ? item.to?.join(", ") : item.from) || "";
          const displayName = address.match(/^(.+?)\s*<[^>]+>$/)?.[1].trim().replace(/^"|"$/g, "") || address || "Draft";
          const isUnread = !draft && !item.read;
          return <li key={item.id}>
            <Link href={draft ? `${EMAILS}/compose?draft=${item.id}` : `${EMAILS}/thread/${item.id}`} prefetch={false}
              className={isUnread ? "mail-list__unread" : undefined}>
              <span className="mail-list__avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
              {isUnread && <span className="mail-list__dot" role="img" aria-label="Unread" />}
              <span className="mail-list__sender" title={address}>{displayName}</span>
              <span className="mail-list__subject">{item.subject || "(No subject)"}</span>
              {!draft && <time dateTime={item.received_at}>{fmtDateTime(item.received_at)}</time>}
              {!draft && item.has_attachment && <small className="mail-list__attachment">Attachment</small>}
            </Link>
          </li>;
        })}</ul>}
    </section>
    {(after || result?.has_more) && <div className="mail-actions mail-pagination">
      {after && <Link className="abtn abtn--ghost" href={href({})}>First page</Link>}
      {result?.has_more && <Link className="abtn abtn--ghost" href={href({after:result.data.at(-1)?.id ?? ""})}>Next page →</Link>}
    </div>}
  </div>;
}
