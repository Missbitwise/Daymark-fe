"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/auth-provider";

function LoadingSession() {
  return <main className="loading" role="status" aria-live="polite">Checking your session…</main>;
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
  }, [status, router]);
  if (status !== "authenticated") return <LoadingSession />;
  return children;
}

export function GuestRoute({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (status === "authenticated") router.replace("/app");
  }, [status, router]);
  if (status === "loading" || status === "authenticated") return <LoadingSession />;
  return children;
}
