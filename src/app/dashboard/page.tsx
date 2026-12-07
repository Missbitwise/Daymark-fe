"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/app/auth-guards";
import { useAuth } from "@/app/auth-provider";

function DashboardRedirect() {
  const router = useRouter();
  const { status } = useAuth();
  useEffect(() => {
    if (status === "authenticated") router.replace("/app");
  }, [status, router]);
  return <main className="loading" role="status">Opening your dashboard…</main>;
}

export default function DashboardPage() {
  return <ProtectedRoute><DashboardRedirect/></ProtectedRoute>;
}
