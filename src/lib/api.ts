export type User = { id: number; email: string; username: string | null; first_name: string | null; last_name: string | null; created_at: string };
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(/\/$/, "");

let cachedUser: User | null = null;
let authStatus: "loading" | "authenticated" | "unauthenticated" = "loading";
let authSnapshot: { status: "loading" | "authenticated" | "unauthenticated"; user: User | null } = { status: authStatus, user: cachedUser };
let refreshInFlight: Promise<boolean> | null = null;
let sessionCheck: Promise<User | null> | null = null;
const authListeners = new Set<() => void>();

function notifyAuthChange() { authListeners.forEach(listener => listener()); }

export const auth = {
  user: () => cachedUser,
  status: () => authStatus,
  snapshot: () => authSnapshot,
  subscribe: (listener: () => void) => { authListeners.add(listener); return () => authListeners.delete(listener); },
  setUser: (user: User | null) => {
    cachedUser = user;
    authStatus = user ? "authenticated" : "unauthenticated";
    authSnapshot = { status: authStatus, user: cachedUser };
    notifyAuthChange();
  },
  initialize: () => {
    if (authStatus !== "loading") return Promise.resolve(cachedUser);
    if (!sessionCheck) {
      sessionCheck = currentUser().then(user => {
        auth.setUser(user);
        return user;
      }).catch(() => {
        auth.setUser(null);
        return null;
      }).finally(() => { sessionCheck = null; });
    }
    return sessionCheck;
  },
};

async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }).then(response => response.ok).catch(() => false).finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

export async function api<T = any>(path: string, init: RequestInit & { noAuth?: boolean } = {}): Promise<T> {
  const { noAuth, ...options } = init;
  const send = () => fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: "include",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });

  let response = await send();
  if (response.status === 401 && !noAuth && path !== "/auth/refresh" && typeof window !== "undefined") {
    if (await refreshSession()) response = await send();
    if (response.status === 401) {
      auth.setUser(null);
    }
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = (typeof body === "string" ? body : body.error || body.message) || message;
    } catch {}
    throw new Error(message);
  }
  return response.status === 204 ? null as T : response.json();
}

export async function currentUser(): Promise<User> {
  return api<User>("/users/me");
}

export async function signInWithGoogle(credential: string): Promise<{ user: User }> {
  return api<{ user: User }>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
    noAuth: true,
  });
}
