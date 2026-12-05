import { Suspense } from "react"; import AuthForm from "@/app/auth-form"; import { GuestRoute } from "@/app/auth-guards";
export default function LoginPage(){return <GuestRoute><Suspense><AuthForm mode="login"/></Suspense></GuestRoute>}
