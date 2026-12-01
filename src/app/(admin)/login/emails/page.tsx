import { redirect } from "next/navigation";

/** Old address: each lead now shows its own notification emails. */
export default function Emails() {
  redirect("/login/leads");
}
