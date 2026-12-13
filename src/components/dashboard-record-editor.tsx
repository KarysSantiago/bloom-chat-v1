import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dashboard } from "@/lib/api";
import { recordFields, reviewRecord, type EditableRecord, type RecordGroup } from "@/lib/dashboard-review";

const titles: Record<RecordGroup, string> = {
  alimentacion_por_dia: "Editar nutrición",
  actividad_por_dia: "Editar actividad",
  animo_estres: "Editar ánimo y estrés",
};

export function DashboardRecordEditor({ group, data, demo, onClose, onSave }: {
  group: RecordGroup;
  data: Dashboard;
  demo: boolean;
  onClose: () => void;
  onSave: (index: number, record: EditableRecord) => void;
}) {
  const records = data[group];
  const [index, setIndex] = useState(0);
  const getValues = (record?: EditableRecord) => Object.fromEntries(
    recordFields[group].map((field) => [field.key, String(record ? (record as unknown as Record<string, unknown>)[field.key] ?? "" : "")]),
  );
  const [values, setValues] = useState<Record<string, string>>(() => getValues(records[0]));
  const [error, setError] = useState("");
  const record = records[index];

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>{titles[group]}</DialogTitle>
          <DialogDescription>Revisa los datos extraídos y confirma tus correcciones. La fecha identifica el registro y no se modifica.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!demo || !record) return;
          try {
            onSave(index, reviewRecord(group, record, values));
          } catch (e) {
            setError(e instanceof Error ? e.message : "Revisa los valores.");
          }
        }} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="review-date">Registro a corregir</Label>
            <select id="review-date" value={index} onChange={(event) => {
              const next = Number(event.target.value);
              setIndex(next);
              setValues(getValues(records[next]));
              setError("");
            }} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
              {records.map((item, i) => <option key={i} value={i}>{item.fecha}{"tipo" in item ? ` · ${item.tipo}` : ""}</option>)}
            </select>
          </div>
          {!record ? <p className="text-sm text-muted-foreground">No hay registros en este periodo.</p> : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recordFields[group].map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={`review-${field.key}`}>{field.label}</Label>
                  <Input id={`review-${field.key}`} type={field.text ? "text" : "number"} min={field.text ? undefined : 0} max={field.max} step="any" required value={values[field.key] ?? ""} onChange={(event) => {
                    setValues((current) => ({ ...current, [field.key]: event.target.value }));
                    setError("");
                  }} />
                </div>
              ))}
            </div>
          )}
          <p className="rounded-md bg-lavender/50 p-3 text-sm text-muted-foreground">
            {demo ? "Modo demo: las correcciones se aplican solo durante esta visita. No se envían a n8n y se pierden al recargar." : "El guardado de correcciones aún no está conectado a n8n. Puedes revisar los campos, pero no guardar cambios reales todavía."}
          </p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!demo || !record}>{demo ? "Aplicar corrección demo" : "Guardado pendiente de n8n"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}