import { createFileRoute } from "@tanstack/react-router";
import { PeriodPage } from "@/components/health-pages";
export const Route = createFileRoute("/periodo")({
  head: () => ({
    meta: [
      { title: "Mi periodo — Bloom" },
      { name: "description", content: "Registro privado de ciclo y síntomas." },
      { property: "og:title", content: "Mi periodo — Bloom" },
      { property: "og:description", content: "Registro privado de ciclo y síntomas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PeriodPage,
});
