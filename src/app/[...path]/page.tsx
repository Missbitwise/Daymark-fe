import ProtectedFallbackPageClient from "@/app/protected-fallback-page-client";

// These are the legacy top-level paths supported by the original catch-all.
// Enumerating them lets Next export a real static document for each alias.
export function generateStaticParams() {
  return ["overview", "tasks", "routines", "reminders", "notes", "friends", "settings", "assistant", "leaderboard"]
    .map(path => ({ path: [path] }));
}

export default function ProtectedFallbackPage() {
  return <ProtectedFallbackPageClient />;
}
