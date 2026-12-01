import { requireAuth } from "@/lib/auth";
import { getEnv, getSetting } from "@/lib/db";
import { changePassword, saveSettings, signOut } from "../actions";
import { Icons } from "../ui";

export const metadata = { title: "Settings" };

const ERRORS: Record<string, string> = {
  current: "Your current password is incorrect.",
  short: "The new password must be at least 10 characters.",
  match: "The new passwords don't match.",
  email: "Enter a valid email address.",
};

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAuth();
  const sp = await searchParams;
  const [owner, notify, envNotify] = await Promise.all([getSetting("owner_name"), getSetting("notify_email"), getEnv("QUOTE_TO_EMAIL")]);

  return (
    <>
      <div className="main__head">
        <h1>Settings</h1>
      </div>
      {sp.saved && <p className="flash" role="status">Settings saved.</p>}
      {sp.error && <p className="flash flash--err" role="alert">{ERRORS[sp.error] ?? "Something went wrong."}</p>}

      <div className="grid2">
        <section className="panel">
          <div className="panel__head"><h2>Your details</h2></div>
          <form action={saveSettings} className="panel__body form-a">
            <label>
              Your first name <span className="hint">Used in greetings and WhatsApp messages</span>
              <input name="owner_name" defaultValue={owner ?? ""} maxLength={60} placeholder="John" />
            </label>
            <label>
              Send new-lead emails to
              <input name="notify_email" type="email" defaultValue={notify ?? ""} maxLength={200} placeholder={envNotify || "you@example.com"} />
            </label>
            <div className="form-a__row">
              <button className="abtn" type="submit">Save</button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel__head"><h2>Change password</h2></div>
          <form action={changePassword} className="panel__body form-a">
            <label>
              Current password
              <input name="current" type="password" autoComplete="current-password" required />
            </label>
            <label>
              New password <span className="hint">At least 10 characters</span>
              <input name="next" type="password" autoComplete="new-password" minLength={10} required />
            </label>
            <label>
              Confirm new password
              <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
            </label>
            <div className="form-a__row">
              <button className="abtn" type="submit">Update password</button>
              <span className="main__hello">You&apos;ll be signed out everywhere.</span>
            </div>
          </form>
        </section>
      </div>

      <form action={signOut}>
        <button className="abtn abtn--ghost" type="submit"><Icons.signout width={16} height={16} /> Sign out</button>
      </form>
    </>
  );
}
