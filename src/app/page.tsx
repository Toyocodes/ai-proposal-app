import { redirect } from "next/navigation";

// Phase 2 replaces this with a redirect to the right home page for each role.
export default function HomePage() {
  redirect("/setup-check");
}
