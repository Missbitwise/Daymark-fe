import InvitationPageClient from "@/app/invitation-page-client";

// Render rewrites every /invite/:token request to this exported shell.
export function generateStaticParams() {
  return [{ token: "__invitation__" }];
}

export default function InvitationPage(){return <InvitationPageClient />}
