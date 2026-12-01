import { redirect } from "next/navigation";

/** Old address (still used by earlier notification emails): open the lead. */
export default async function Booking({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/login/leads/${encodeURIComponent((await params).id)}`);
}
