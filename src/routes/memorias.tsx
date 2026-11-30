import { createFileRoute } from "@tanstack/react-router";
import { MemoriesPage } from "@/components/memories-page";
export const Route = createFileRoute("/memorias")({
  head: () => ({
    meta: [
      { title: "Memorias y bitácora — Bloom" },
      { name: "description", content: "Memorias de Bloom y bitácora para tu consulta médica." },
      { property: "og:title", content: "Memorias y bitácora — Bloom" },
      { property: "og:description", content: "Memorias de Bloom y bitácora para tu consulta médica." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MemoriesPage,
});
