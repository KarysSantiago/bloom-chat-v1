import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BloomFrame, LoadState } from "@/components/bloom-common";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, downloadNotes, errorMessage, isDemo } from "@/lib/api";
import type { BloomMemory } from "@/lib/bloom-contracts";

export function BloomMemories() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["bloom-memories"], queryFn: () => api.memories(), retry: false, staleTime: isDemo ? Infinity : 0 });
  const [deleting, setDeleting] = useState<BloomMemory | null>(null);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  return <BloomFrame>
    <PageHeading eyebrow="Memorias y consulta" title="Lo que Bloom recuerda de ti" description={isDemo ? "Memorias de una paciente ficticia" : "Preferencias, intolerancias y condiciones registradas"} />
    <LoadState pending={query.isPending} error={query.error} retry={() => void query.refetch()} />
    {!query.error && <ul className="mt-7 divide-y border-y">{query.data?.map((memory) => <li key={memory.id} className="flex min-w-0 items-start gap-4 py-5"><Brain className="mt-1 size-5 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-primary">{memory.categoria}</p><p className="mt-2 break-words text-sm leading-6">{memory.texto}</p></div><Button variant="ghost" size="icon" title="Eliminar memoria" aria-label={`Eliminar memoria: ${memory.texto}`} onClick={() => { setDeleteError(""); setDeleting(memory); }}><Trash2 className="text-muted-foreground" /></Button></li>)}</ul>}
    {query.data?.length === 0 && <p className="py-8 text-sm text-muted-foreground">Bloom aún no tiene memorias registradas.</p>}
    <section className="mt-10 border-l-4 border-primary bg-mint/30 px-5 py-6 sm:px-7"><h2 className="font-display text-2xl">Bitácora para mi Doctora</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Tu seguimiento y dudas para la próxima consulta.</p><Button className="mt-5 h-auto min-h-9 whitespace-normal" disabled={exporting} onClick={async () => { setExporting(true); try { await downloadNotes(); toast.success(isDemo ? "Resumen de ejemplo descargado" : "Resumen descargado"); } catch (err) { toast.error(errorMessage(err)); } finally { setExporting(false); } }}><Download />{exporting ? "Preparando resumen…" : "Exportar resumen para consulta"}</Button></section>
    <Dialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}><DialogContent><DialogHeader><DialogTitle>¿Eliminar esta memoria?</DialogTitle><DialogDescription>{deleting?.texto}</DialogDescription></DialogHeader><p className="text-sm text-muted-foreground">{isDemo ? "Solo se eliminará de esta vista de ejemplo." : "Esta acción eliminará la memoria de tu registro en n8n."}</p>{deleteError && <p role="alert" className="break-words text-sm text-destructive">{deleteError}</p>}<DialogFooter><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="destructive" disabled={busy} onClick={async () => { if (!deleting) return; setBusy(true); setDeleteError(""); try { await api.deleteMemory(deleting.id); client.setQueryData<BloomMemory[]>(["bloom-memories"], (old) => old?.filter((item) => item.id !== deleting.id)); setDeleting(null); toast.success(isDemo ? "Memoria retirada del ejemplo" : "Memoria eliminada"); } catch (err) { setDeleteError(errorMessage(err)); } finally { setBusy(false); } }}><Trash2 />{busy ? "Eliminando…" : "Eliminar memoria"}</Button></DialogFooter></DialogContent></Dialog>
  </BloomFrame>;
}