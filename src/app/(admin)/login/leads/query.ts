import { STATUSES } from "@/lib/db";

type Params = Record<string, string | string[] | undefined>;

export type LeadQuery = {
  status: string;
  q: string;
  page: number;
  source: "" | "csv";
};

/** Reads the leads filters (status, search, source, page) from search params, ignoring anything unknown. */
export function parseLeadQuery(sp: Params | URLSearchParams): LeadQuery {
  const get = (name: string) => {
    const v = sp instanceof URLSearchParams ? sp.get(name) : sp[name];
    return typeof v === "string" ? v : "";
  };
  const page = Number(get("page"));
  return {
    status: STATUSES.find((s) => s.value === get("status"))?.value ?? "",
    source: get("source") === "csv" ? "csv" : "",
    q: get("q").trim().slice(0, 80),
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
  if (f.source === "csv") where.push("id IN (SELECT booking_id FROM csv_leads)");
  if (f.q) {
    where.push("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR car LIKE ? OR address LIKE ? OR service_label LIKE ? OR notes LIKE ?)");
    binds.push(...Array(7).fill(`%${f.q}%`));
  }
  return {
    where: where.length ? `WHERE ${where.join(" AND ")}` : "",
    binds,
    order: "created_at DESC, id DESC",
  };
}

/** Builds a URL for `path` with the current filters, overridden by `over`. Defaults are left out. */
export function leadHref(path: string, f: LeadQuery, over: Partial<Record<keyof LeadQuery, string | number>> = {}) {
  const merged: Record<string, string | number> = { ...f, page: "", ...over };
  const p = new URLSearchParams();
  for (const key of ["status", "q", "source", "page"]) {
    const v = merged[key];
    if (v === "" || v === undefined || (key === "page" && Number(v) <= 1)) continue;
    p.set(key, String(v));
  }
  const s = p.toString();
  return `${path}${s ? `?${s}` : ""}`;
}
