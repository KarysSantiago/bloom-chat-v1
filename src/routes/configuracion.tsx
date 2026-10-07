import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/health-pages";
export const Route = createFileRoute("/configuracion")({
  head: () => ({
    meta: [
      { title: "Configuración — Bloom" },
      { name: "description", content: "Tratamientos, conexiones y memorias de Bloom." },
      { property: "og:title", content: "Configuración — Bloom" },
      { property: "og:description", content: "Tratamientos, conexiones y memorias de Bloom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});
