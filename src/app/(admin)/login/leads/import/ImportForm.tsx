"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { importLeads } from "./actions";

export default function ImportForm() {
  const [state, action, pending] = useActionState(importLeads, undefined);
  const [fileName, setFileName] = useState("");

  return (
    <form action={action} className="panel__body form-a">
      <label className="upload">
        <strong>{fileName || "Choose leads.csv"}</strong>
        <span className="main__hello">CSV file, up to 900 KB</span>
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          onChange={(e) => setFileName(e.currentTarget.files?.[0]?.name ?? "")}
        />
      </label>

      {state?.ok === false && <p className="flash flash--err" role="alert">{state.error}</p>}
      {state?.ok && (
        <div className="flash" role="status">
          Imported {state.imported} {state.imported === 1 ? "lead" : "leads"}
          {state.spam ? ` (${state.spam} marked as spam)` : ""}.
          {state.skipped ? ` Skipped ${state.skipped} already in the dashboard.` : ""}{" "}
          <Link href="/login/leads?source=csv">See imported leads →</Link>
          {state.warnings.length > 0 && (
            <ul className="steps" style={{ marginTop: 8 }}>
              {state.warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          )}
        </div>
      )}

      <div className="form-a__row">
        <button className="abtn abtn--lg" type="submit" disabled={pending}>
          {pending ? "Importing…" : "Import leads"}
        </button>
      </div>
    </form>
  );
}
