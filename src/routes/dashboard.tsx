import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/health-pages";
export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Mi salud — Bloom" },
      { name: "description", content: "Resumen editable de salud metabólica." },
      { property: "og:title", content: "Mi salud — Bloom" },
      { property: "og:description", content: "Resumen editable de salud metabólica." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});
