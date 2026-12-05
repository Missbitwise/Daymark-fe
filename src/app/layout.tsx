import type { Metadata } from "next";
import "./globals.css";
import "./workspace.css";
import { AuthProvider } from "@/app/auth-provider";

export const metadata: Metadata = { title: "Daymark — Make room for what matters", description: "A calm, considered workspace for your tasks, routines, and ideas." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{document.documentElement.dataset.theme=localStorage.getItem('daymark_theme')||'light'}catch{}`}} /></head><body><AuthProvider>{children}</AuthProvider></body></html>;
}
