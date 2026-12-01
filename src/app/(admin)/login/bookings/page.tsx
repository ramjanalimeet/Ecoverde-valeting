import RequestList, { type RequestSearchParams } from "../RequestList";

export const metadata = { title: "Bookings" };

export default function Bookings({ searchParams }: { searchParams: Promise<RequestSearchParams> }) {
  return <RequestList searchParams={searchParams} />;
}
