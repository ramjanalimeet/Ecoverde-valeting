import RequestList, { type RequestSearchParams } from "../RequestList";

export const metadata = { title: "All Leads" };

export default function Leads({ searchParams }: { searchParams: Promise<RequestSearchParams> }) {
  return <RequestList searchParams={searchParams} leads />;
}
