import { createFileRoute } from "@tanstack/react-router";
import { DoctorPage } from "@/components/doctor-page";
export const Route = createFileRoute("/medico")({
  head: () => ({
    meta: [
      { title: "Portal médico — Bloom" },
      { name: "description", content: "Registro de planes clínicos para pacientes de Bloom." },
      { property: "og:title", content: "Portal médico — Bloom" },
      { property: "og:description", content: "Registro de planes clínicos para pacientes de Bloom." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DoctorPage,
});
