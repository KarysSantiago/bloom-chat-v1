import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, isDemoMode, type DoctorPlan } from "@/lib/api";

const empty = (): DoctorPlan => ({
  id_paciente: "",
  diagnostico: "",
  medicamentos: [{ farmaco: "", dosis: "", horario: "", frecuencia: "" }],
  suplementos: [{ nombre: "", dosis: "", horario: "" }],
  dieta_objetivos: { carbohidratos_pct: 40, proteinas_g: 90, agua_l: 2, restricciones: "" },
  estilo_vida_objetivos: { pasos_minimos: 8000, ejercicio_min_semana: 150, horas_sueno: 7 },
  recomendaciones_observaciones: "",
});

export function DoctorPage() {
  const [plan, setPlan] = useState<DoctorPlan>(empty);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof DoctorPlan>(k: K, v: DoctorPlan[K]) => setPlan((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        ...plan,
        medicamentos: plan.medicamentos.filter((m) => m.farmaco.trim()),
        suplementos: plan.suplementos.filter((s) => s.nombre.trim()),
      };
      if (!isDemoMode) await apiFetch("/api/v1/doctor/plan", { method: "POST", body: JSON.stringify(body) });
      toast.success(isDemoMode ? "Plan validado (modo demo, no se envió)" : "Plan clínico guardado");
      setPlan(empty());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo guardar el plan");
    } finally {
      setBusy(false);
    }
  };

  const num = (v: string) => Number(v) || 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <PageHeading eyebrow="Portal médico" title="Nuevo plan clínico" description="El plan más reciente por paciente y profesional queda como activo." />
      <form onSubmit={submit} className="mt-6 space-y-6">
        <Section title="Paciente y diagnóstico">
          <Field label="ID de paciente"><Input required value={plan.id_paciente} onChange={(e) => set("id_paciente", e.target.value)} /></Field>
          <Field label="Diagnóstico"><Input required placeholder="SOMP Fenotipo A + Resistencia a la Insulina" value={plan.diagnostico} onChange={(e) => set("diagnostico", e.target.value)} /></Field>
        </Section>

        <Section title="Medicamentos">
          {plan.medicamentos.map((m, i) => (
            <Row key={i} onRemove={() => set("medicamentos", plan.medicamentos.filter((_, j) => j !== i))}>
              {(["farmaco", "dosis", "horario", "frecuencia"] as const).map((k) => (
                <Input key={k} aria-label={k} placeholder={k === "farmaco" ? "Fármaco" : k[0]!.toUpperCase() + k.slice(1)} value={m[k]}
                  onChange={(e) => set("medicamentos", plan.medicamentos.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />
              ))}
            </Row>
          ))}
          <Button type="button" variant="secondary" size="sm" onClick={() => set("medicamentos", [...plan.medicamentos, { farmaco: "", dosis: "", horario: "", frecuencia: "" }])}><Plus /> Añadir medicamento</Button>
        </Section>

        <Section title="Suplementos">
          {plan.suplementos.map((s, i) => (
            <Row key={i} onRemove={() => set("suplementos", plan.suplementos.filter((_, j) => j !== i))}>
              {(["nombre", "dosis", "horario"] as const).map((k) => (
                <Input key={k} aria-label={k} placeholder={k[0]!.toUpperCase() + k.slice(1)} value={s[k]}
                  onChange={(e) => set("suplementos", plan.suplementos.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />
              ))}
            </Row>
          ))}
          <Button type="button" variant="secondary" size="sm" onClick={() => set("suplementos", [...plan.suplementos, { nombre: "", dosis: "", horario: "" }])}><Plus /> Añadir suplemento</Button>
        </Section>

        <Section title="Objetivos de dieta">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Carbohidratos (%)"><Input type="number" value={plan.dieta_objetivos.carbohidratos_pct} onChange={(e) => set("dieta_objetivos", { ...plan.dieta_objetivos, carbohidratos_pct: num(e.target.value) })} /></Field>
            <Field label="Proteínas (g)"><Input type="number" value={plan.dieta_objetivos.proteinas_g} onChange={(e) => set("dieta_objetivos", { ...plan.dieta_objetivos, proteinas_g: num(e.target.value) })} /></Field>
            <Field label="Agua (L)"><Input type="number" step="0.1" value={plan.dieta_objetivos.agua_l} onChange={(e) => set("dieta_objetivos", { ...plan.dieta_objetivos, agua_l: num(e.target.value) })} /></Field>
          </div>
          <Field label="Restricciones"><Input value={plan.dieta_objetivos.restricciones} onChange={(e) => set("dieta_objetivos", { ...plan.dieta_objetivos, restricciones: e.target.value })} /></Field>
        </Section>

        <Section title="Objetivos de estilo de vida">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Pasos mínimos diarios"><Input type="number" value={plan.estilo_vida_objetivos.pasos_minimos} onChange={(e) => set("estilo_vida_objetivos", { ...plan.estilo_vida_objetivos, pasos_minimos: num(e.target.value) })} /></Field>
            <Field label="Ejercicio (min/semana)"><Input type="number" value={plan.estilo_vida_objetivos.ejercicio_min_semana} onChange={(e) => set("estilo_vida_objetivos", { ...plan.estilo_vida_objetivos, ejercicio_min_semana: num(e.target.value) })} /></Field>
            <Field label="Horas de sueño"><Input type="number" step="0.5" value={plan.estilo_vida_objetivos.horas_sueno} onChange={(e) => set("estilo_vida_objetivos", { ...plan.estilo_vida_objetivos, horas_sueno: num(e.target.value) })} /></Field>
          </div>
        </Section>

        <Section title="Recomendaciones y observaciones">
          <Textarea rows={4} value={plan.recomendaciones_observaciones} onChange={(e) => set("recomendaciones_observaciones", e.target.value)} />
        </Section>

        <Button type="submit" disabled={busy} className="w-full sm:w-auto">{busy ? "Guardando…" : "Guardar plan clínico"}</Button>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="space-y-3 rounded-lg border bg-card p-5 shadow-soft"><legend className="px-1 text-sm font-semibold">{title}</legend>{children}</fieldset>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <Label className="grid gap-1.5 text-xs font-medium text-muted-foreground">{label}{children}</Label>;
}
function Row({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <div className="grid flex-1 gap-2 sm:grid-cols-4">{children}</div>
      <Button type="button" variant="ghost" size="icon" aria-label="Quitar" onClick={onRemove}><Trash2 /></Button>
    </div>
  );
}
