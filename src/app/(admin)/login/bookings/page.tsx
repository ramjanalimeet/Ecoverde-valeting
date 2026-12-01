import { redirect } from "next/navigation";

/** Old address: bookings now live under Leads. */
export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const status = (await searchParams).status;
  redirect(typeof status === "string" && status ? `/login/leads?status=${encodeURIComponent(status)}` : "/login/leads");
}
