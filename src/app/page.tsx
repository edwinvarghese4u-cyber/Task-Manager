import { redirect } from "next/navigation";

export default function Home() {
  // Middleware sends unauthenticated visitors to /login; if we get here
  // with a session, send them on to the dashboard.
  redirect("/dashboard");
}
