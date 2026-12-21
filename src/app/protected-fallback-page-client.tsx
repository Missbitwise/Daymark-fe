"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/app/auth-guards";
import { useAuth } from "@/app/auth-provider";

const views = new Set(["overview", "tasks", "routines", "reminders", "notes", "friends", "settings", "assistant", "leaderboard"]);

function ProductivityRedirect() {
  const params = useParams<{ path: string[] }>();
  const router = useRouter();
  const { status } = useAuth();
  useEffect(() => {
    if (status !== "authenticated") return;
    const firstSegment = params.path[0];
    const view = firstSegment && views.has(firstSegment) ? firstSegment : "overview";
    router.replace(`/app?view=${view}`);
  }, [params.path, router, status]);
  return <main className="loading" role="status">Opening your workspace…</main>;
}

export default function ProtectedFallbackPageClient() {
  return <ProtectedRoute><ProductivityRedirect /></ProtectedRoute>;
}
