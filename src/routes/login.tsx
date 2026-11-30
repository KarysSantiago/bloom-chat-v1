import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/login-page";
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión — Bloom" },
      { name: "description", content: "Accede de forma segura a Bloom." },
      { property: "og:title", content: "Iniciar sesión — Bloom" },
      { property: "og:description", content: "Accede de forma segura a Bloom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});
