import ProtectedFallbackPageClient from "@/app/protected-fallback-page-client";


export function generateStaticParams() {
  return ["overview", "tasks", "routines", "reminders", "notes", "friends", "settings", "assistant", "leaderboard"]
    .map(path => ({ path: [path] })); 
}

export default function ProtectedFallbackPage() {
  return <ProtectedFallbackPageClient />;
}
