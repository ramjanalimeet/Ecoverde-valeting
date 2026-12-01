import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { Icons } from "../../ui";
import ImportForm from "./ImportForm";

export const metadata = { title: "Import leads" };

export default async function ImportLeads() {
  await requireAuth();
  return (
    <>
      <Link href="/login/leads" className="back"><Icons.back width={16} height={16} /> All leads</Link>
      <div className="main__head">
        <h1>Import leads</h1>
        <p className="main__hello">Bring in leads from your old website export (leads.csv).</p>
      </div>

      <div className="detail">
        <section className="panel">
          <div className="panel__head"><h2>Upload a CSV file</h2></div>
          <ImportForm />
        </section>

        <section className="panel">
          <div className="panel__head"><h2>How it works</h2></div>
          <div className="panel__body">
            <ol className="steps">
              <li>
                The first row must be the column names. These are read:{" "}
                <code>id</code>, <code>date_received</code>, <code>name</code>, <code>phone</code>, <code>email</code>,{" "}
                <code>address</code>, <code>car</code>, <code>pets</code>, <code>service</code>, <code>notes</code>,{" "}
                <code>photo_files</code>, <code>status</code>.
              </li>
              <li>The customer&apos;s notes become the lead&apos;s message. Old messages are marked as read.</li>
              <li>Leads marked <code>spam</code> go under Spam; everything else keeps its status, or New.</li>
              <li>Importing the same file again is safe — leads already in the dashboard are skipped.</li>
              <li>Photo file names are kept in each lead&apos;s private notes; the photos themselves stay on the old site.</li>
            </ol>
          </div>
        </section>
      </div>
    </>
  );
}
