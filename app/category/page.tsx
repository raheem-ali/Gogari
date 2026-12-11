import { redirect } from "next/navigation";

// Old Solamo page: Gogari uses /explore.
export default function Page() {
  redirect("/explore");
}
