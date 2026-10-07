import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/components/health-pages";
export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — Bloom" },
      { name: "description", content: "Datos generales y contexto de salud personal." },
      { property: "og:title", content: "Mi perfil — Bloom" },
      { property: "og:description", content: "Datos generales y contexto de salud personal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});
