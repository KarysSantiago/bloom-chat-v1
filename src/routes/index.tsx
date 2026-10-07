import { createFileRoute } from "@tanstack/react-router";
import { ChatHub } from "@/components/chat-hub";

// No head() here: the home route inherits title/description/og/twitter from
// __root.tsx, and ships no og:image so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bloom — Tu acompañante de salud metabólica" },
      {
        name: "description",
        content: "Conversación privada y seguimiento diario para tu bienestar metabólico.",
      },
      { property: "og:title", content: "Bloom — Tu acompañante de salud metabólica" },
      {
        property: "og:description",
        content: "Conversación privada y seguimiento diario para tu bienestar metabólico.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return <ChatHub />;
}
