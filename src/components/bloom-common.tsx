import { RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api";

export function BloomFrame({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">{children}</div>;
}
export function LoadState({ pending, error, retry }: { pending: boolean; error: unknown; retry: () => void }) {
  if (pending) return <p role="status" className="py-12 text-center text-sm text-muted-foreground">Cargando tu seguimiento…</p>;
  if (error) return <div role="alert" className="my-8 border-l-4 border-destructive bg-destructive/5 p-5"><p className="break-words text-sm">{errorMessage(error)}</p><Button variant="outline" className="mt-3" onClick={retry}><RefreshCw /> Reintentar</Button></div>;
  return null;
}
export function DataCard({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return <article className={`min-w-0 rounded-lg border bg-card p-5 shadow-soft sm:p-6 ${className}`}><h2 className="font-display text-xl">{title}</h2>{children}</article>;
}