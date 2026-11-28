import { useState, type ReactNode } from "react";
import { Plus, Save, Stethoscope, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BloomFrame } from "@/components/bloom-common";
import { useBloomAuth } from "@/components/bloom-auth";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage, isDemo } from "@/lib/api";
import { canCreatePlan, planSchema, type ClinicalPlan } from "@/lib/bloom-contracts";

function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block min-w-0 text-sm font-medium"><span className="mb-2 block">{label}</span>{children}</label>; }
function PlanSection({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) { return <section className="border-b py-7"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">{title}</h2>{action}</div>{children}</section>; }
function emptyPlan(): ClinicalPlan {
  return { id_paciente: "", diagnostico: "", medicamentos: [], suplementos: [], dieta_objetivos: { carbohidratos_porcentaje: 0, proteinas_gramos: 0, agua_litros: 0, restricciones: "" }, estilo_vida_objetivos: { pasos_minimos_diarios: 0, ejercicio_minutos_semana: 0, sueno_horas: 0 }, recomendaciones_observaciones: "" };
}
export function BloomDoctor() {
  const { role } = useBloomAuth();
  const [plan, setPlan] = useState<ClinicalPlan>(emptyPlan);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  if (!canCreatePlan(role)) return <BloomFrame><Stethoscope className="size-8 text-primary" /><h1 className="mt-5 font-display text-3xl">Portal médico</h1><p role="alert" className="mt-4 text-sm">Esta vista requiere una sesión con rol médico.</p></BloomFrame>;
  const medicine = (index: number, key: keyof ClinicalPlan["medicamentos"][number], value: string) => setPlan((old) => ({ ...old, medicamentos: old.medicamentos.map((item, i) => i === index ? { ...item, [key]: value } : item) }));
  const supplement = (index: number, key: keyof ClinicalPlan["suplementos"][number], value: string) => setPlan((old) => ({ ...old, suplementos: old.suplementos.map((item, i) => i === index ? { ...item, [key]: value } : item) }));
  return <BloomFrame>
    <PageHeading eyebrow="Portal médico" title="Nuevo plan clínico" description={isDemo ? "Formulario de ejemplo · no se envía a n8n" : "Plan de acompañamiento metabólico · SOMP / SOP"} />
    <form onChange={() => setSaved(false)} onSubmit={async (event) => {
      event.preventDefault(); setError(""); setSaved(false);
      const result = planSchema.safeParse(plan);
      if (!result.success) { setError(result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" · ")); return; }
      setBusy(true);
      try { const response = await api.createPlan(result.data); setSaved(true); toast.success(response.demo ? "Plan validado en modo de ejemplo; no se ha guardado en n8n." : "Plan clínico guardado"); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
    }}>
      <fieldset disabled={busy}>
        <PlanSection title="Paciente y diagnóstico"><div className="grid gap-5 md:grid-cols-[1fr_2fr]"><Field label="Identificador de la paciente"><Input name="id_paciente" required value={plan.id_paciente} onChange={(e) => setPlan({ ...plan, id_paciente: e.target.value })} /></Field><Field label="Diagnóstico"><Input name="diagnostico" required placeholder="SOMP Fenotipo A + Resistencia a la Insulina" value={plan.diagnostico} onChange={(e) => setPlan({ ...plan, diagnostico: e.target.value })} /></Field></div></PlanSection>
        <PlanSection title="Medicamentos" action={<Button type="button" variant="outline" onClick={() => setPlan({ ...plan, medicamentos: [...plan.medicamentos, { farmaco: "", dosis: "", horario: "08:00", frecuencia: "" }] })}><Plus /> Añadir medicamento</Button>}>
          {!plan.medicamentos.length && <p className="text-sm text-muted-foreground">Sin medicamentos añadidos.</p>}
          <div className="space-y-6">{plan.medicamentos.map((item, index) => <div key={index} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr_auto]"><Field label={`Fármaco ${index + 1}`}><Input required value={item.farmaco} onChange={(e) => medicine(index, "farmaco", e.target.value)} /></Field><Field label={`Dosis del medicamento ${index + 1}`}><Input required placeholder="Ej. 500 mg" value={item.dosis} onChange={(e) => medicine(index, "dosis", e.target.value)} /></Field><Field label={`Horario del medicamento ${index + 1}`}><Input type="time" required value={item.horario} onChange={(e) => medicine(index, "horario", e.target.value)} /></Field><Field label={`Frecuencia del medicamento ${index + 1}`}><Input required placeholder="Ej. Cada 24 horas" value={item.frecuencia} onChange={(e) => medicine(index, "frecuencia", e.target.value)} /></Field><Button type="button" variant="ghost" size="icon" title="Eliminar medicamento" aria-label={`Eliminar medicamento ${index + 1}`} onClick={() => setPlan({ ...plan, medicamentos: plan.medicamentos.filter((_, i) => i !== index) })}><Trash2 /></Button></div>)}</div>
        </PlanSection>
        <PlanSection title="Suplementos" action={<Button type="button" variant="outline" onClick={() => setPlan({ ...plan, suplementos: [...plan.suplementos, { nombre: "", dosis: "", horario: "08:00" }] })}><Plus /> Añadir suplemento</Button>}>
          {!plan.suplementos.length && <p className="text-sm text-muted-foreground">Sin suplementos añadidos.</p>}
          <div className="space-y-6">{plan.suplementos.map((item, index) => <div key={index} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"><Field label={`Nombre del suplemento ${index + 1}`}><Input required value={item.nombre} onChange={(e) => supplement(index, "nombre", e.target.value)} /></Field><Field label={`Dosis del suplemento ${index + 1}`}><Input required value={item.dosis} onChange={(e) => supplement(index, "dosis", e.target.value)} /></Field><Field label={`Horario del suplemento ${index + 1}`}><Input type="time" required value={item.horario} onChange={(e) => supplement(index, "horario", e.target.value)} /></Field><Button type="button" variant="ghost" size="icon" title="Eliminar suplemento" aria-label={`Eliminar suplemento ${index + 1}`} onClick={() => setPlan({ ...plan, suplementos: plan.suplementos.filter((_, i) => i !== index) })}><Trash2 /></Button></div>)}</div>
        </PlanSection>
        <PlanSection title="Objetivos de alimentación"><div className="grid gap-5 sm:grid-cols-3"><Field label="Meta de carbohidratos (%)"><Input name="carbohidratos_porcentaje" type="number" min={0} max={100} step="any" required value={plan.dieta_objetivos.carbohidratos_porcentaje} onChange={(e) => setPlan({ ...plan, dieta_objetivos: { ...plan.dieta_objetivos, carbohidratos_porcentaje: Number(e.target.value) } })} /></Field><Field label="Proteínas (g)"><Input name="proteinas_gramos" type="number" min={0} step="any" required value={plan.dieta_objetivos.proteinas_gramos} onChange={(e) => setPlan({ ...plan, dieta_objetivos: { ...plan.dieta_objetivos, proteinas_gramos: Number(e.target.value) } })} /></Field><Field label="Agua (litros)"><Input name="agua_litros" type="number" min={0} step="any" required value={plan.dieta_objetivos.agua_litros} onChange={(e) => setPlan({ ...plan, dieta_objetivos: { ...plan.dieta_objetivos, agua_litros: Number(e.target.value) } })} /></Field></div><div className="mt-5"><Field label="Restricciones alimentarias"><Textarea name="restricciones" value={plan.dieta_objetivos.restricciones} onChange={(e) => setPlan({ ...plan, dieta_objetivos: { ...plan.dieta_objetivos, restricciones: e.target.value } })} /></Field></div></PlanSection>
        <PlanSection title="Objetivos de estilo de vida"><div className="grid gap-5 sm:grid-cols-3"><Field label="Pasos mínimos diarios"><Input name="pasos_minimos_diarios" type="number" min={0} step={1} required value={plan.estilo_vida_objetivos.pasos_minimos_diarios} onChange={(e) => setPlan({ ...plan, estilo_vida_objetivos: { ...plan.estilo_vida_objetivos, pasos_minimos_diarios: Number(e.target.value) } })} /></Field><Field label="Ejercicio (min / semana)"><Input name="ejercicio_minutos_semana" type="number" min={0} step="any" required value={plan.estilo_vida_objetivos.ejercicio_minutos_semana} onChange={(e) => setPlan({ ...plan, estilo_vida_objetivos: { ...plan.estilo_vida_objetivos, ejercicio_minutos_semana: Number(e.target.value) } })} /></Field><Field label="Sueño (horas)"><Input name="sueno_horas" type="number" min={0} max={24} step="any" required value={plan.estilo_vida_objetivos.sueno_horas} onChange={(e) => setPlan({ ...plan, estilo_vida_objetivos: { ...plan.estilo_vida_objetivos, sueno_horas: Number(e.target.value) } })} /></Field></div></PlanSection>
        <PlanSection title="Recomendaciones y observaciones"><Textarea aria-label="Recomendaciones y observaciones" name="recomendaciones_observaciones" className="min-h-32" value={plan.recomendaciones_observaciones} onChange={(e) => setPlan({ ...plan, recomendaciones_observaciones: e.target.value })} /></PlanSection>
        {error && <p role="alert" className="mt-5 break-words text-sm text-destructive">{error}</p>}
        {saved && <p role="status" className="mt-5 text-sm text-primary">{isDemo ? "Plan validado como ejemplo. No se ha guardado ni enviado a n8n." : "El plan se guardó correctamente en n8n."}</p>}
        <div className="flex flex-wrap items-center gap-3 py-7"><Button type="submit" disabled={busy || saved}><Save />{busy ? "Guardando…" : isDemo ? "Validar plan de ejemplo" : "Guardar plan clínico"}</Button><Button type="button" variant="ghost" disabled={busy} onClick={() => { setPlan(emptyPlan()); setSaved(false); setError(""); }}>Limpiar formulario</Button></div>
      </fieldset>
    </form>
  </BloomFrame>;
}