import { Download, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiFetch, demoDashboard, demoMemories, isDemoMode, type Memoria } from "@/lib/api";

function download(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function MemoriesPage() {
  const [items, setItems] = useState<Memoria[] | null>(null);
  useEffect(() => {
    if (isDemoMode) return setItems(demoMemories);
    apiFetch<Memoria[] | { memories: Memoria[] }>("/api/v1/memories")
      .then((r) => setItems(Array.isArray(r) ? r : r.memories ?? []))
      .catch((e: Error) => { toast.error(e.message); setItems([]); });
  }, []);

  const remove = async (id: Memoria["id"]) => {
    try {
      if (!isDemoMode) await apiFetch(`/api/v1/memories/${encodeURIComponent(String(id))}`, { method: "DELETE" });
      setItems((list) => list?.filter((m) => m.id !== id) ?? null);
      toast.success("Memoria eliminada");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo eliminar");
    }
  };

  const exportNotes = async () => {
    try {
      if (isDemoMode) {
        const demo = { preguntas: demoDashboard(5).preguntas_pendientes_medico, memorias: demoMemories };
        return download(new Blob([JSON.stringify(demo, null, 2)], { type: "application/json" }), "bloom-bitacora.json");
      }
      const r = await apiFetch<Blob | object>("/api/v1/doctor-notes");
      const blob = r instanceof Blob ? r : new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
      download(blob, blob.type.includes("pdf") ? "bloom-bitacora.pdf" : "bloom-bitacora.json");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "No se pudo exportar");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <PageHeading eyebrow="Memorias" title="Lo que Bloom recuerda de ti" description="Intolerancias, preferencias y condiciones clínicas detectadas en tus conversaciones." />
      <ul className="space-y-3">
        {items === null && <li className="text-sm text-muted-foreground">Cargando…</li>}
        {items?.length === 0 && <li className="text-sm text-muted-foreground">Aún no hay memorias.</li>}
        {items?.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3 rounded-lg border bg-card p-4 shadow-soft">
            <div>
              <Badge variant="secondary">{m.memory_type}</Badge>
              <p className="mt-2 text-sm">{m.content}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Eliminar memoria" onClick={() => void remove(m.id)}>
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      <section className="rounded-lg border bg-warm/60 p-6">
        <h2 className="font-display text-2xl">Bitácora para mi Doctora</h2>
        <p className="mt-1 text-sm text-muted-foreground">Descarga el resumen preparado para tu próxima consulta.</p>
        <Button className="mt-4" onClick={() => void exportNotes()}>
          <Download /> Exportar resumen para consulta
        </Button>
      </section>
    </div>
  );
}
