"use client";

import { useActionState } from "react";
import { QUOTE_OPTIONS } from "@/lib/quote";
import { addLeads } from "./actions";

export default function LeadForm({ bulk }: { bulk: boolean }) {
  const [state, action, pending] = useActionState(addLeads, undefined);
  const values = state?.values ?? {};
  return (
    <form action={action} className="panel__body form-a" key={state?.attempt ?? 0}>
      <input type="hidden" name="mode" value={bulk ? "bulk" : "single"} />
      {bulk ? (
        <>
          <label>
            Paste leads from a spreadsheet
            <textarea name="rows" defaultValue={values.rows} rows={9} maxLength={64000} required aria-describedby="bulk-hint" />
          </label>
          <p id="bulk-hint" className="lead-entry__hint">
            Paste up to 50 rows with tab-separated columns in this order: Name, Phone, Email, Address, Vehicle, Notes.
            Include a name and either a phone number or an email address for every lead.
          </p>
        </>
      ) : (
        <>
          <label>Name <input name="name" defaultValue={values.name} maxLength={100} required /></label>
          <p className="lead-entry__hint">Enter a phone number or email address.</p>
          <label>Phone <input name="phone" type="tel" defaultValue={values.phone} maxLength={36} /></label>
          <label>Email <input name="email" type="email" defaultValue={values.email} maxLength={254} /></label>
          <label>Address or postcode <input name="address" defaultValue={values.address} maxLength={200} /></label>
          <label>Vehicle <input name="car" defaultValue={values.car} maxLength={100} /></label>
          <label>Service
            <select name="service" defaultValue={values.service}>
              {QUOTE_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>Private notes <textarea name="notes" defaultValue={values.notes} maxLength={1000} rows={3} /></label>
        </>
      )}
      {state?.error && <p className="flash flash--err" role="alert">{state.error}</p>}
      <div className="form-a__row">
        <button className="abtn" type="submit" disabled={pending}>
          {pending ? "Saving…" : bulk ? "Save leads" : "Save lead"}
        </button>
      </div>
    </form>
  );
}
