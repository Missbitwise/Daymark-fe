import { Suspense } from "react";
import AuthForm from "@/app/auth-form";
import { GuestRoute } from "@/app/auth-guards";

export default function RegisterPage() {
  return <GuestRoute><Suspense><AuthForm mode="register"/></Suspense></GuestRoute>;
}
