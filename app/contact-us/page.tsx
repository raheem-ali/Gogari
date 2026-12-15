import { redirect } from "next/navigation";

// Page from the old template: Gogari does not use it.
export default function Page() {
  redirect("/account#support");
}
