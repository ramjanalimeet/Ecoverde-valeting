import { requireAuth } from "@/lib/auth";
import { SITE } from "@/data/site";
import { getEnv, getSetting } from "@/lib/db";
import { changePassword, saveSettings } from "../actions";

export const metadata = { title: "Settings" };

const ERRORS: Record<string, string> = {
  email: "That email address doesn't look right.",
  current: "Your current password is incorrect.",
  short: "The new password must be at least 10 characters.",
  match: "The new passwords don't match.",
};

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAuth();
  const sp = await searchParams;
  const [notifyEmail, ownerName, envEmail] = await Promise.all([getSetting("notify_email"), getSetting("owner_name"), getEnv("QUOTE_TO_EMAIL")]);
  const defaultEmail = envEmail || SITE.email;
  return (
    <>
      <div className="main__head">
        <h1>Settings</h1>
      </div>
      {sp.error && <p className="flash flash--err">{ERRORS[sp.error] ?? "Something went wrong."}</p>}
      {sp.saved && <p className="flash" role="status">Settings saved.</p>}
      <section className="panel settings-card">
        <form action={saveSettings} className="panel__body form-a">
          <h2 className="settings-card__title">Notifications</h2>
          <label>
            Send new quote requests to
            <input name="notify_email" type="email" defaultValue={notifyEmail ?? ""} placeholder={defaultEmail} maxLength={200} autoComplete="email" />
            <span className="hint">Leave blank to use {defaultEmail}.</span>
          </label>
          <label>
            Your name <span className="hint">(shown on the Overview)</span>
            <input name="owner_name" defaultValue={ownerName ?? "John"} maxLength={60} autoComplete="given-name" />
          </label>
          <div className="form-a__row">
            <button className="abtn abtn--lg" type="submit">
              Save settings
            </button>
          </div>
        </form>
      </section>
      <section className="panel settings-card">
        <form action={changePassword} className="panel__body form-a">
          <h2 className="settings-card__title">Change your password</h2>
          <label>
            Current password
            <input name="current" type="password" autoComplete="current-password" required />
          </label>
          <label>
            New password
            <input name="next" type="password" autoComplete="new-password" minLength={10} required />
          </label>
          <label>
            Confirm new password
            <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
          </label>
          <div className="form-a__row">
            <button className="abtn abtn--lg" type="submit">
              Update password
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
