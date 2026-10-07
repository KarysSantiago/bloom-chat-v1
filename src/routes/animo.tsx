import { createFileRoute } from "@tanstack/react-router";
import { MoodPage } from "@/components/health-pages";
export const Route = createFileRoute("/animo")({
  head: () => ({
    meta: [
      { title: "Estado de ánimo — Bloom" },
      { name: "description", content: "Registro privado de emociones y estrés percibido." },
      { property: "og:title", content: "Estado de ánimo — Bloom" },
      { property: "og:description", content: "Registro privado de emociones y estrés percibido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MoodPage,
});
