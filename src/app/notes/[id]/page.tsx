import NotePageClient from "@/app/note-page-client";

// Render rewrites every /notes/:id request to this exported shell. The browser
// URL remains unchanged and the real note ID is read from the pathname below.
export function generateStaticParams() {
  return [{ id: "__note__" }];
}

export default function NotePage() {
  return <NotePageClient />;
}
