"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { auth, type User } from "@/lib/api";

type AuthState = { status: "loading" | "authenticated" | "unauthenticated"; user: User | null };
const AuthContext = createContext<AuthState>({ status: "loading", user: null });
const serverSnapshot: AuthState = { status: "loading", user: null };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    auth.subscribe,
    auth.snapshot,
    () => serverSnapshot,
  );

  useEffect(() => { void auth.initialize(); }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
