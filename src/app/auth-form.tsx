"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { api, auth, signInWithGoogle, type User } from "@/lib/api";
import { useAuth } from "@/app/auth-provider";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential?: string }) => void; auto_select?: boolean }) => void;
          renderButton: (element: HTMLElement, options: { theme: string; size: string; text: string; shape: string; width: number }) => void;
        };
      };
    };
  }
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const params = useSearchParams();
  const router = useRouter();
  const { status } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const googleButton = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const element = googleButton.current;
    if (!googleReady || !clientId || !element || !window.google) return;

    element.replaceChildren();
    window.google.accounts.id.initialize({
      client_id: clientId,
      auto_select: false,
      callback: async ({ credential }) => {
        if (!credential) {
          setError("Google sign-in did not return a credential. Please try again.");
          return;
        }
        setBusy(true);
        setError("");
        try {
          const result = await signInWithGoogle(credential);
          auth.setUser(result.user);
          const requested = params.get("next") || "/app";
          router.replace(requested.startsWith("/") && !requested.startsWith("//") ? requested : "/app");
        } catch (reason) {
          setError(reason instanceof Error ? reason.message : "Google sign-in failed. Please try again.");
          setBusy(false);
        }
      },
    });
    window.google.accounts.id.renderButton(element, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: Math.min(400, Math.max(240, element.clientWidth)),
    });
  }, [googleReady, params, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const payload: Record<string, string> = {
      email: String(data.get("email") || ""),
      password: String(data.get("password") || ""),
    };
    if (mode === "register") {
      payload.first_name = String(data.get("first_name") || "");
      const username = String(data.get("username") || "").trim();
      if (username) payload.username = username;
    }

    try {
      const result = await api<{ user: User }>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload),
        noAuth: true,
      });
      auth.setUser(result.user);
      const requested = params.get("next") || "/app";
      router.replace(requested.startsWith("/") && !requested.startsWith("//") ? requested : "/app");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to continue");
      setBusy(false);
    }
  }

  if (status === "loading" || status === "authenticated") {
    return <main className="loading" role="status" aria-live="polite">Checking your session…</main>;
  }

  return <main className="auth-page"><Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setGoogleReady(true)} onError={() => setError("Google sign-in could not load. Please try again later.")} /><a className="brand" href="/"><span className="brand-mark">d</span> daymark</a><form className="auth-modal auth-page-card" onSubmit={submit}><div className="eyebrow">WELCOME TO DAYMARK</div><h2>{mode === "login" ? "Welcome back." : "Make space for you."}</h2><p>{mode === "login" ? "Pick up where you left off." : "A calmer way to plan your day starts here."}</p><div className="google-signin"><div ref={googleButton} className="google-signin-button" />{!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && <div className="form-error">Google sign-in is not configured. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID.</div>}</div><div className="auth-divider"><span>or continue with email</span></div>{mode === "register" && <><label>First name<input name="first_name" required/></label><label>Username <small>(optional)</small><input name="username" minLength={3}/></label></>}<label>Email address<input type="email" name="email" required/></label><label>Password<input type="password" name="password" minLength={8} required/></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button modal-submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button><div className="auth-switch">{mode === "login" ? "New to Daymark?" : "Already have an account?"} <a href={`${mode === "login" ? "/register" : "/login"}${params.get("next") ? `?next=${encodeURIComponent(params.get("next")!)}` : ""}`}>{mode === "login" ? "Create an account" : "Log in"}</a></div></form></main>;
}
