import { redirect } from "next/navigation";

/** Old address: customer messages are now a filter on Leads. */
export default function Messages() {
  redirect("/login/leads?view=unread");
}
