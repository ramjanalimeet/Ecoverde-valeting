import { STATUSES } from "@/lib/db";

type Params = Record<string, string | string[] | undefined>;

export const PERIODS = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
  { value: "365", label: "Last 12 months" },
] as const;

export const CONTACTS = [
  { value: "phone", label: "Has phone", sql: "phone IS NOT NULL AND phone != ''" },
  { value: "email", label: "Has email", sql: "email IS NOT NULL AND email != ''" },
  { value: "message", label: "Left a message", sql: "message IS NOT NULL AND message != ''" },
] as const;

export const SORTS = [
  { value: "newest", label: "Newest first", sql: "created_at DESC, id DESC" },
  { value: "oldest", label: "Oldest first", sql: "created_at ASC, id ASC" },
  { value: "name", label: "Name A–Z", sql: "name COLLATE NOCASE ASC, id DESC" },
] as const;

export type LeadQuery = {
  status: string;
  q: string;
  service: string;
  period: string;
  contact: string;
  sort: string;
  page: number;
};

/** Reads the leads filters from search params, ignoring anything unknown. */
export function parseLeadQuery(sp: Params | URLSearchParams): LeadQuery {
  const get = (name: string) => {
    const v = sp instanceof URLSearchParams ? sp.get(name) : sp[name];
    return typeof v === "string" ? v : "";
  };
  const pick = <T extends readonly { value: string }[]>(list: T, v: string) => list.find((i) => i.value === v)?.value ?? "";
  const page = Number(get("page"));
  return {
    status: pick(STATUSES, get("status")),
    q: get("q").trim().slice(0, 80),
    service: get("service").slice(0, 120),
    period: pick(PERIODS, get("period")),
    contact: pick(CONTACTS, get("contact")),
    sort: pick(SORTS, get("sort")),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

/** WHERE clause (+ binds) and ORDER BY for a lead query. `status` can be left out to count every tab. */
export function leadSql(f: LeadQuery, { withStatus = true } = {}) {
  const where: string[] = [];
  const binds: unknown[] = [];
  if (withStatus && f.status) {
    where.push("status = ?");
    binds.push(f.status);
  }
  if (f.q) {
    where.push("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR car LIKE ? OR address LIKE ? OR service_label LIKE ? OR notes LIKE ?)");
    binds.push(...Array(7).fill(`%${f.q}%`));
  }
  if (f.service) {
    where.push("service = ?");
    binds.push(f.service);
  }
  if (f.period) {
    where.push("created_at >= ?");
    binds.push(new Date(Date.now() - Number(f.period) * 86_400_000).toISOString());
  }
  const contact = CONTACTS.find((c) => c.value === f.contact);
  if (contact) where.push(`(${contact.sql})`);
  return {
    where: where.length ? `WHERE ${where.join(" AND ")}` : "",
    binds,
    order: (SORTS.find((s) => s.value === f.sort) ?? SORTS[0]).sql,
  };
}

/** Builds a URL for `path` with the current filters, overridden by `over`. Defaults are left out. */
export function leadHref(path: string, f: LeadQuery, over: Partial<Record<keyof LeadQuery, string | number>> = {}) {
  const merged: Record<string, string | number> = { ...f, page: "", ...over };
  const p = new URLSearchParams();
  for (const key of ["status", "q", "service", "period", "contact", "sort", "page"]) {
    const v = merged[key];
    if (v === "" || v === undefined || (key === "page" && Number(v) <= 1) || (key === "sort" && v === "newest")) continue;
    p.set(key, String(v));
  }
  const s = p.toString();
  return `${path}${s ? `?${s}` : ""}`;
}
