import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/dashboard-page";
export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Tablero de adherencia — Bloom" },
      { name: "description", content: "Adherencia a planes médicos, nutrición, actividad y ánimo." },
      { property: "og:title", content: "Tablero de adherencia — Bloom" },
      { property: "og:description", content: "Adherencia a planes médicos, nutrición, actividad y ánimo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});
