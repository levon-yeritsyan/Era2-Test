import { redirect } from "next/navigation";

/**
 * Root route — immediately redirects to the Queue screen.
 */
export default function Home() {
  redirect("/queue");
}
